const assert = require('node:assert/strict');
const test = require('node:test');
const {isExpectedMongo, isCochaYaApi, isCochaYaWeb} = require('./start-local-contract.cjs');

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

test('solo reconoce el HTML del servidor Vite del proyecto', () => {
  const html = '<html><head><title>cochaYa! · Reportes ciudadanos de Cochabamba</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx?t=123"></script></body></html>';
  assert.equal(isCochaYaWeb(html), true);
  assert.equal(isCochaYaWeb(html.replace('cochaYa!', 'otra app')), false);
  assert.equal(isCochaYaWeb('<div id="root"></div>'), false);
});
