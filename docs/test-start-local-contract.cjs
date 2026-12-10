const assert = require('node:assert/strict');
const test = require('node:test');
const {mkdtemp, mkdir, rm, writeFile} = require('node:fs/promises');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {computeBuildFingerprint} = require('../backend/lib/buildFingerprint.cjs');
const {isExpectedMongo, isCochaYaApi, isCurrentCochaYaApi, isCochaYaWeb} = require('./start-local-contract.cjs');

test('solo reconoce MongoDB con el directorio persistente de la demo', () => {
  assert.equal(isExpectedMongo({parsed: {storage: {dbPath: '/tmp/cochaa/.local/mongodb'}}}, '/tmp/cochaa/.local/mongodb'), true);
  assert.equal(isExpectedMongo({parsed: {storage: {dbPath: '/tmp/other-mongodb'}}}, '/tmp/cochaa/.local/mongodb'), false);
  assert.equal(isExpectedMongo({parsed: {}}, '/tmp/cochaa/.local/mongodb'), false);
});

test('solo reconoce la respuesta de identidad de la API cochaYa!', () => {
  assert.equal(isCochaYaApi({message: 'cochaYa! API disponible', version: '1.1.0'}), true);
  assert.equal(isCochaYaApi('{"message":"cochaYa! API disponible","version":"1.2.0"}'), true);
  assert.equal(isCochaYaApi({message: 'API disponible'}), false);
  assert.equal(isCochaYaApi('no es JSON'), false);
});

test('solo reutiliza una API cuyo código cargado coincide con el backend actual', () => {
  const fingerprint = 'a'.repeat(64);
  assert.equal(isCurrentCochaYaApi({message: 'cochaYa! API disponible', version: '1.1.0', buildFingerprint: fingerprint}, fingerprint), true);
  assert.equal(isCurrentCochaYaApi({message: 'cochaYa! API disponible', version: '1.1.0', buildFingerprint: 'b'.repeat(64)}, fingerprint), false);
  assert.equal(isCurrentCochaYaApi({message: 'cochaYa! API disponible', version: '1.1.0'}, fingerprint), false);
});

test('la huella cambia cuando cambia un archivo de backend que forma parte del runtime', async () => {
  const root = await mkdtemp(join(tmpdir(), 'cochaya-build-fingerprint-'));
  try {
    for (const directory of ['config', 'controllers', 'lib', 'middleware', 'models', 'routes']) await mkdir(join(root, directory));
    await Promise.all(['server.js', 'package.json', 'package-lock.json'].map(file => writeFile(join(root, file), file)));
    await writeFile(join(root, 'routes', 'incidents.js'), 'versión uno');
    const before = computeBuildFingerprint(root);
    await writeFile(join(root, 'routes', 'incidents.js'), 'versión dos');
    assert.notEqual(computeBuildFingerprint(root), before);
  } finally {await rm(root, {recursive: true, force: true});}
});

test('solo reconoce el HTML del servidor Vite del proyecto', () => {
  const html = '<html><head><title>cochaYa! · Reportes ciudadanos de Cochabamba</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx?t=123"></script></body></html>';
  assert.equal(isCochaYaWeb(html), true);
  assert.equal(isCochaYaWeb(html.replace('cochaYa!', 'otra app')), false);
  assert.equal(isCochaYaWeb('<div id="root"></div>'), false);
});
