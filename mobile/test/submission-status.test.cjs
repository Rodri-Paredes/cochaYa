'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {checkSubmissionStatus, isSubmissionReceipt} = require('../submissionStatus.cjs');

const receipt = {_id: 'incident-1', title: 'Bache en avenida', status: 'pending', createdAt: '2026-10-16T12:00:00.000Z'};

test('consulta con la clave original y confirma solo después de validar el recibo', async () => {
  const calls = [];
  const result = await checkSubmissionStatus({
    operationKey: 'same-operation-key',
    lookup: async key => {calls.push(key); return receipt;},
    onConfirmed: value => calls.push(value._id),
  });
  assert.equal(result, receipt);
  assert.deepEqual(calls, ['same-operation-key', 'incident-1']);
});

test('si todavía no existe el reporte conserva la clave y no confirma', async () => {
  let confirmed = false;
  await assert.rejects(checkSubmissionStatus({
    operationKey: 'same-operation-key',
    lookup: async key => {assert.equal(key, 'same-operation-key'); throw new Error('Aún no aparece');},
    onConfirmed: () => {confirmed = true;},
  }), /Aún no aparece/);
  assert.equal(confirmed, false);
});

test('rechaza recibos vacíos, incompletos o de estado desconocido', async () => {
  for (const value of [null, {}, {...receipt, status: 'unknown'}, {...receipt, createdAt: 'invalid'}]) {
    assert.equal(isSubmissionReceipt(value), false);
    await assert.rejects(checkSubmissionStatus({operationKey: 'same-operation-key', lookup: async () => value, onConfirmed() {}}), /no permitió confirmar/);
  }
});

test('rechaza una clave inválida antes de consultar el servidor', async () => {
  let lookedUp = false;
  await assert.rejects(checkSubmissionStatus({operationKey: 'short', lookup: async () => {lookedUp = true;}, onConfirmed() {}}), /clave de operación/);
  assert.equal(lookedUp, false);
});
