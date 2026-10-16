const assert = require('node:assert/strict');
const test = require('node:test');
const {timeoutFailureMessage} = require('../requestFailure.cjs');

test('un tiempo agotado en una escritura advierte que el cambio puede haberse aplicado', () => {
  const error = Object.assign(new Error('deadline'), {name: 'TimeoutError'});
  assert.match(timeoutFailureMessage(error, true), /puede haberse aplicado/);
  assert.match(timeoutFailureMessage(error, true), /antes de repetirlo/);
});

test('un tiempo agotado en una consulta permite reintentar', () => {
  const error = Object.assign(new Error('deadline'), {name: 'TimeoutError'});
  assert.match(timeoutFailureMessage(error, false), /tardó demasiado/);
  assert.match(timeoutFailureMessage(error, false), /inténtalo de nuevo/);
});

test('no clasifica desconexiones y errores HTTP como tiempos agotados', () => {
  assert.equal(timeoutFailureMessage(new TypeError('Network request failed'), true), undefined);
  assert.equal(timeoutFailureMessage(new Error('Solicitud rechazada'), true), undefined);
  assert.equal(timeoutFailureMessage(null, false), undefined);
});
