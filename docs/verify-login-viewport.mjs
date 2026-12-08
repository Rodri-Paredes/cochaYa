// Verifica el acceso web con el viewport reducido que simula un teclado móvil.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const web = process.env.EVIDENCE_WEB_URL || 'http://127.0.0.1:5178';
const output = process.env.COCHAYA_AUTH_EVIDENCE_DIR || 'docs/evidencias/2026-10-17/auth';
const profile = await mkdtemp(join(tmpdir(), 'cochaya-auth-viewport-'));
const firefox = spawn('firefox', ['--headless', '--no-remote', '--profile', profile, '--remote-debugging-port=9237'], {stdio: 'ignore'});
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
let socket;

try {
  const response = await fetch(`${web}/login`);
  assert.equal(response.status, 200, 'La web debe servir la ruta de inicio de sesión');

  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      socket = new WebSocket('ws://127.0.0.1:9237/session');
      await new Promise((resolve, reject) => {
        socket.addEventListener('open', resolve, {once: true});
        socket.addEventListener('error', reject, {once: true});
      });
      break;
    } catch {
      await wait(100);
    }
  }
  assert.equal(socket?.readyState, 1, 'Firefox debe abrir su canal de prueba');

  let sequence = 0;
  const pending = new Map();
  const errors = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
    if (message.method === 'log.entryAdded' && message.params.type === 'javascript' && message.params.level === 'error') {
      errors.push(message.params.text);
    }
  };

  const bidi = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => reject(new Error(`${method} agotó el tiempo`)), 15000);
    pending.set(id, message => {
      clearTimeout(timer);
      if (message.type === 'error') reject(new Error(message.message));
      else resolve(message.result);
    });
    socket.send(JSON.stringify({id, method, params}));
  });
  await bidi('session.new', {capabilities: {}});
  const {context} = await bidi('browsingContext.create', {type: 'tab'});
  await bidi('session.subscribe', {events: ['log.entryAdded']});

  const decode = value => value.type === 'object'
    ? Object.fromEntries(value.value.map(([key, item]) => [key, decode(item)]))
    : value.type === 'array' ? value.value.map(decode) : value.value;
  const evaluate = async expression => {
    const result = await bidi('script.evaluate', {expression, target: {context}, awaitPromise: true});
    if (result.type === 'exception') throw new Error(result.exceptionDetails.text);
    return decode(result.result);
  };
  const until = async expression => {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      if (await evaluate(expression)) return;
      await wait(50);
    }
    throw new Error(`No apareció el estado esperado: ${expression}`);
  };
  const checks = [];
  const check = name => { checks.push(name); console.log(`PASS ${name}`); };

  await bidi('browsingContext.setViewport', {context, viewport: {width: 390, height: 844}, devicePixelRatio: 1});
  await bidi('browsingContext.navigate', {context, url: `${web}/login`, wait: 'complete'});
  await until("!!document.querySelector('#email') && !!document.querySelector('#password')");

  for (const [width, height] of [[390, 844], [360, 740]]) {
    await bidi('browsingContext.setViewport', {context, viewport: {width, height}, devicePixelRatio: 1});
    await wait(100);
    assert.ok(await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), `No debe haber desbordamiento a ${width}px`);
    check(`Login sin desbordamiento horizontal a ${width}×${height}`);

    for (const [selector, fieldName] of [['#email', 'correo'], ['#password', 'contraseña']]) {
      await evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`);
      await bidi('browsingContext.setViewport', {context, viewport: {width, height: 390}, devicePixelRatio: 1});
      await until("document.querySelector('.app-auth')?.dataset.keyboardOpen === 'true'");
      const fieldVisibleExpression = `(() => {const rect=document.activeElement.getBoundingClientRect();const bottom=window.visualViewport?.offsetTop+window.visualViewport?.height||window.innerHeight;return rect.top>=0&&rect.bottom<=bottom;})()`;
      await until(fieldVisibleExpression);
      const fieldState = await evaluate(`(() => {const rect=document.activeElement.getBoundingClientRect();const bottom=window.visualViewport?.offsetTop+window.visualViewport?.height||window.innerHeight;return {top:rect.top,bottom:rect.bottom,visibleBottom:bottom,scrollY,visible:rect.top>=0&&rect.bottom<=bottom};})()`);
      assert.ok(fieldState.visible, `El campo de ${fieldName} debe quedar visible a ${width}px: ${JSON.stringify(fieldState)}`);
      await until("getComputedStyle(document.querySelector('.app-auth-story')).visibility === 'hidden'");
      assert.ok(await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'));
      check(`Teclado simulado conserva visible el campo de ${fieldName} y libera espacio a ${width}px`);

      await evaluate("document.querySelector('.app-auth-submit').scrollIntoView({block:'end',behavior:'auto'})");
      const submitVisible = await evaluate(`(() => {const rect=document.querySelector('.app-auth-submit').getBoundingClientRect();const bottom=window.visualViewport?.offsetTop+window.visualViewport?.height||window.innerHeight;return rect.top>=0&&rect.bottom<=bottom;})()`);
      assert.ok(submitVisible, `El botón de ingreso debe poder desplazarse a la zona visible a ${width}px`);
      check(`Botón Ingresar accesible con teclado abierto a ${width}px`);

      if (width === 390 && selector === '#password') {
        const screenshot = await bidi('browsingContext.captureScreenshot', {context, origin: 'document', format: {type: 'image/png'}});
        await mkdir(output, {recursive: true});
        await writeFile(join(output, 'login-keyboard-390.png'), Buffer.from(screenshot.data, 'base64'));
      }

      await bidi('browsingContext.setViewport', {context, viewport: {width, height}, devicePixelRatio: 1});
      await until("!document.querySelector('.app-auth')?.dataset.keyboardOpen && getComputedStyle(document.querySelector('.app-auth-story')).visibility === 'visible'");
      await evaluate(`document.querySelector(${JSON.stringify(selector)}).blur()`);
      check(`Cierre del teclado restaura el diseño tras editar ${fieldName} a ${width}px`);
    }
  }

  assert.deepEqual(errors, [], 'No debe haber errores JavaScript en el login');
  await mkdir(output, {recursive: true});
  await writeFile(join(output, 'login-viewport.json'), JSON.stringify({
    at: new Date().toISOString(),
    web,
    browser: 'Firefox headless con viewport reducido para simular teclado; no sustituye Safari/Chrome en teléfonos',
    checks,
    errors,
  }, null, 2));
  console.log(`Evidencia: ${join(output, 'login-viewport.json')}`);
} finally {
  socket?.close();
  firefox.kill();
  await wait(250);
  await rm(profile, {recursive: true, force: true});
}
