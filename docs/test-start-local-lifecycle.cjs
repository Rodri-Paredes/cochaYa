const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {createServer} = require('node:http');
const {connect} = require('node:net');
const {chmod, copyFile, mkdtemp, mkdir, rm, stat, symlink, writeFile} = require('node:fs/promises');
const {join, resolve} = require('node:path');
const {tmpdir} = require('node:os');
const {test} = require('node:test');

const repo = resolve(__dirname, '..');

async function freePort() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const {port} = server.address();
  await new Promise((resolveClose, reject) => server.close(error => error ? reject(error) : resolveClose()));
  return port;
}

async function ports() {
  let selected;
  do {
    selected = await Promise.all([freePort(), freePort(), freePort()]);
  } while (new Set(selected).size !== selected.length);
  return {mongo: selected[0], api: selected[1], web: selected[2]};
}

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'cochaya-local-lifecycle-'));
  await mkdir(join(root, 'docs'));
  await copyFile(join(repo, 'docs/start-local.cjs'), join(root, 'docs/start-local.cjs'));
  await copyFile(join(repo, 'docs/start-local-contract.cjs'), join(root, 'docs/start-local-contract.cjs'));
  await symlink(join(repo, 'backend'), join(root, 'backend'), 'dir');
  await symlink(join(repo, 'project'), join(root, 'project'), 'dir');
  return root;
}

function runLauncher(root, selectedPorts, extraEnv = {}, statePath = join(root, 'private-state')) {
  const child = spawn(process.execPath, ['docs/start-local.cjs'], {
    cwd: root,
    env: {
      ...process.env,
      COCHAYA_LOCAL_STATE_DIR: statePath,
      COCHAYA_MONGO_PORT: String(selectedPorts.mongo),
      COCHAYA_API_PORT: String(selectedPorts.api),
      COCHAYA_WEB_PORT: String(selectedPorts.web),
      ...extraEnv,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', chunk => {output += chunk.toString();});
  child.stderr.on('data', chunk => {output += chunk.toString();});
  return {child, output: () => output};
}

async function waitForText(running, phrase, timeoutMs = 90000) {
  const startedAt = Date.now();
  while (!running.output().includes(phrase)) {
    if (running.child.exitCode !== null) throw Error(`El lanzador terminó (${running.child.exitCode}): ${running.output()}`);
    if (Date.now() - startedAt > timeoutMs) throw Error(`Tiempo agotado esperando “${phrase}”: ${running.output()}`);
    await new Promise(resolveDelay => setTimeout(resolveDelay, 200));
  }
  return running.output();
}

async function stopLauncher(child) {
  if (child.exitCode !== null) return;
  const exited = once(child, 'exit');
  child.kill('SIGTERM');
  let timeout;
  try {
    await Promise.race([
      exited,
      new Promise((_, reject) => {timeout = setTimeout(() => reject(Error('El lanzador no terminó después de SIGTERM')), 15000);}),
    ]);
  } finally {clearTimeout(timeout);}
}

async function assertPortClosed(port) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const socket = connect(port, '127.0.0.1');
    const result = await new Promise(resolveResult => {
      socket.once('connect', () => {socket.destroy(); resolveResult('open');});
      socket.once('error', error => resolveResult(error.code === 'ECONNREFUSED' ? 'closed' : error.code));
    });
    if (result === 'closed') return;
    await new Promise(resolveDelay => setTimeout(resolveDelay, 150));
  }
  assert.fail(`El puerto ${port} continúa abierto después de cerrar los servicios propios`);
}

test('arranca MongoDB, API y web desde cero en carpeta temporal y cierra solo sus procesos con SIGTERM', {timeout: 120000}, async () => {
  const root = await fixture();
  const selectedPorts = await ports();
  const statePath = join(root, '.local');
  await mkdir(join(statePath, 'mongodb'), {recursive: true, mode: 0o755});
  await chmod(statePath, 0o755);
  await chmod(join(statePath, 'mongodb'), 0o755);
  await writeFile(join(statePath, 'jwt-secret'), 'temporary-demo-secret');
  await chmod(join(statePath, 'jwt-secret'), 0o644);
  let running;
  try {
    running = runLauncher(root, selectedPorts, {}, statePath);
    const output = await waitForText(running, 'cochaYa! local listo:');
    assert.match(output, /MongoDB iniciada/);
    assert.match(output, /API iniciada/);
    assert.match(output, /web iniciada/);

    assert.equal((await stat(statePath)).mode & 0o777, 0o700);
    assert.equal((await stat(join(statePath, 'mongodb'))).mode & 0o777, 0o700);
    assert.equal((await stat(join(statePath, 'jwt-secret'))).mode & 0o777, 0o600);

    const api = await fetch(`http://127.0.0.1:${selectedPorts.api}/`);
    assert.equal(api.status, 200);
    const apiBody = await api.json();
    assert.equal(apiBody.message, 'cochaYa! API disponible');
    assert.match(apiBody.buildFingerprint, /^[a-f0-9]{64}$/);
    const web = await fetch(`http://127.0.0.1:${selectedPorts.web}/`);
    assert.equal(web.status, 200);
    assert.match(await web.text(), /cochaYa!/);

    await stopLauncher(running.child);
    running = undefined;
    await Promise.all(Object.values(selectedPorts).map(assertPortClosed));
  } finally {
    if (running) await stopLauncher(running.child).catch(() => {});
    await rm(root, {recursive: true, force: true});
  }
});

test('rechaza puertos repetidos antes de crear estado o iniciar servicios', {timeout: 10000}, async () => {
  const root = await fixture();
  const selectedPorts = await ports();
  const running = runLauncher(root, {...selectedPorts, api: selectedPorts.mongo});
  try {
    const [code] = await once(running.child, 'close');
    assert.equal(code, 1);
    assert.match(running.output(), /MongoDB, API y web deben usar puertos diferentes/);
    await assert.rejects(stat(join(root, 'private-state')), {code: 'ENOENT'});
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('rechaza una carpeta de estado personalizada existente si no es privada', {timeout: 10000}, async () => {
  const root = await fixture();
  const selectedPorts = await ports();
  const statePath = join(root, 'shared-state');
  await mkdir(statePath, {mode: 0o755});
  await chmod(statePath, 0o755);
  const running = runLauncher(root, selectedPorts, {}, statePath);
  try {
    const [code] = await once(running.child, 'close');
    assert.equal(code, 1);
    assert.match(running.output(), /debe tener permisos privados 0700/);
    assert.equal((await stat(statePath)).mode & 0o777, 0o755);
    await assert.rejects(stat(join(statePath, 'mongodb')), {code: 'ENOENT'});
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('rechaza rutas de estado que sean enlaces simbólicos antes de iniciar servicios', {timeout: 10000}, async () => {
  const root = await fixture();
  const selectedPorts = await ports();
  const targetPath = join(root, 'private-target');
  const statePath = join(root, 'state-link');
  await mkdir(targetPath, {mode: 0o700});
  await chmod(targetPath, 0o700);
  await symlink(targetPath, statePath, 'dir');
  const running = runLauncher(root, selectedPorts, {}, statePath);
  try {
    const [code] = await once(running.child, 'close');
    assert.equal(code, 1);
    assert.match(running.output(), /debe ser un directorio real, no un enlace simbólico/);
    assert.equal((await stat(targetPath)).mode & 0o777, 0o700);
    await assert.rejects(stat(join(targetPath, 'mongodb')), {code: 'ENOENT'});
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('ante un puerto de API ajeno informa el conflicto y conserva vivo el servicio externo', {timeout: 30000}, async () => {
  const root = await fixture();
  const selectedPorts = await ports();
  const foreign = createServer((request, response) => {response.writeHead(200, {'Content-Type': 'text/plain'}); response.end('servicio externo');});
  foreign.listen(selectedPorts.api, '127.0.0.1');
  await once(foreign, 'listening');
  let running;
  try {
    running = runLauncher(root, selectedPorts);
    const launcherExited = once(running.child, 'exit');
    const output = await waitForText(running, 'El puerto de http://127.0.0.1:', 20000);
    const [code] = await launcherExited;
    assert.equal(code, 1);
    assert.match(output, /responde con otro servicio/);

    const response = await fetch(`http://127.0.0.1:${selectedPorts.api}/`);
    assert.equal(await response.text(), 'servicio externo');
    await assertPortClosed(selectedPorts.mongo);
    running = undefined;
  } finally {
    if (running) await stopLauncher(running.child).catch(() => {});
    foreign.closeAllConnections();
    await new Promise(resolveClose => foreign.close(resolveClose));
    await rm(root, {recursive: true, force: true});
  }
});

test('detecta una API cochaYa! antigua y no la detiene ni la declara lista', {timeout: 30000}, async () => {
  const root = await fixture();
  const selectedPorts = await ports();
  const stale = createServer((request, response) => {
    response.writeHead(200, {'Content-Type': 'application/json'});
    response.end(JSON.stringify({message: 'cochaYa! API disponible', version: '1.1.0', buildFingerprint: 'old-build'}));
  });
  stale.listen(selectedPorts.api, '127.0.0.1');
  await once(stale, 'listening');
  let running;
  try {
    running = runLauncher(root, selectedPorts);
    const launcherExited = once(running.child, 'exit');
    const output = await waitForText(running, 'se inició con código anterior o no verificable', 20000);
    const [code] = await launcherExited;
    assert.equal(code, 1);
    assert.match(output, /No se detuvo porque este lanzador no la creó/);
    const response = await fetch(`http://127.0.0.1:${selectedPorts.api}/`);
    assert.equal((await response.json()).buildFingerprint, 'old-build');
    await assertPortClosed(selectedPorts.mongo);
    running = undefined;
  } finally {
    if (running) await stopLauncher(running.child).catch(() => {});
    stale.closeAllConnections();
    await new Promise(resolveClose => stale.close(resolveClose));
    await rm(root, {recursive: true, force: true});
  }
});
