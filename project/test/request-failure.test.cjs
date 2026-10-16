const assert = require('node:assert/strict');
const test = require('node:test');
const {timeoutFailureMessage, markOutcomeUnknown, isOutcomeUnknown} = require('../src/lib/requestFailure.cjs');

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

test('marca y reconoce un resultado de escritura incierto sin cambiar su mensaje', () => {
  const error = markOutcomeUnknown(new Error('No llegó la confirmación a tiempo.'));
  assert.equal(error.message, 'No llegó la confirmación a tiempo.');
  assert.equal(isOutcomeUnknown(error), true);
  assert.equal(isOutcomeUnknown(new Error('Datos inválidos')), false);
});
