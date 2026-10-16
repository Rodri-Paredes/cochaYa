const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const source = readFileSync(join(__dirname, '../sessionValidation.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const runtime = { exports: {} };
new Function('exports', 'require', 'module', compiled)(runtime.exports, require, runtime);
const { parseStoredSession, validateSession } = runtime.exports;
const validSession = {
  _id: 'citizen-001',
  name: 'Ciudadana de prueba',
  email: 'ciudadana@example.test',
  role: 'citizen',
  token: 'jwt-test',
  refreshToken: 'a'.repeat(64),
};

test('acepta el contrato de sesión emitido por la API', () => {
  assert.doesNotThrow(() => validateSession(validSession));
});

test('restaura una sesión guardada que cumple el contrato', () => {
  assert.deepEqual(parseStoredSession(JSON.stringify(validSession)), validSession);
});

for (const [label, value] of [
  ['JSON corrupto', '{'],
  ['sin identidad', JSON.stringify({ ...validSession, _id: '' })],
]) {
  test(`rechaza sesión guardada ${label}`, () => {
    assert.throws(() => parseStoredSession(value), /sesión.*válida/);
  });
}

for (const [label, changes] of [
  ['identificador faltante', { _id: undefined }],
  ['token vacío', { token: ' ' }],
  ['token de renovación faltante', { refreshToken: undefined }],
  ['token de renovación con formato inválido', { refreshToken: 'short' }],
  ['nombre vacío', { name: '' }],
  ['correo faltante', { email: undefined }],
  ['rol no permitido', { role: 'superuser' }],
]) {
  test(`rechaza sesión con ${label}`, () => {
    assert.throws(() => validateSession({ ...validSession, ...changes }), /sesión válida/);
  });
}
