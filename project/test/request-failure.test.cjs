const assert = require('node:assert/strict');
const test = require('node:test');
const {timeoutFailureMessage} = require('../src/lib/requestFailure.cjs');

test('el tiempo agotado de una escritura informa que el resultado puede ser incierto', () => {
  const error = Object.assign(new Error('deadline'), {name: 'TimeoutError'});
  assert.match(timeoutFailureMessage(error, true), /puede haberse aplicado/);
  assert.match(timeoutFailureMessage(error, true), /antes de repetirlo/);
});

test('el tiempo agotado de una consulta indica que puede reintentarse', () => {
  const error = Object.assign(new Error('deadline'), {name: 'TimeoutError'});
  assert.match(timeoutFailureMessage(error, false), /tardó demasiado/);
  assert.match(timeoutFailureMessage(error, false), /inténtalo de nuevo/);
});

test('los errores de conexión y HTTP conservan su clasificación actual', () => {
  assert.equal(timeoutFailureMessage(new TypeError('Network request failed'), true), undefined);
  assert.equal(timeoutFailureMessage(new Error('Solicitud rechazada'), true), undefined);
  assert.equal(timeoutFailureMessage(null, false), undefined);
});
