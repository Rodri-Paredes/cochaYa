const assert = require('node:assert/strict');
const test = require('node:test');
const Delivery = require('../models/PushDelivery');
const Device = require('../models/PushDevice');
const {
  receipts,
  receiptRetryDelayMs,
  receiptExpired,
  scheduleReceiptRetry,
  failExpiredReceipt,
} = require('../lib/notifications');

test('aplica backoff creciente y un máximo de una hora para errores de recibos', () => {
  assert.equal(receiptRetryDelayMs(1), 30_000);
  assert.equal(receiptRetryDelayMs(2), 60_000);
  assert.equal(receiptRetryDelayMs(8), 3_600_000);
  assert.equal(receiptRetryDelayMs(30), 3_600_000);

  const now = 1_797_120_000_000;
  const job = {state: 'ticket', receiptAttempts: 1, nextAttempt: new Date(0)};
  scheduleReceiptRetry(job, new Error('proveedor fuera de servicio'), now);
  assert.equal(job.state, 'ticket');
  assert.equal(job.receiptAttempts, 2);
  assert.equal(job.receiptError, 'proveedor fuera de servicio');
  assert.equal(job.nextAttempt.getTime(), now + 60_000);
});

test('marca como no confirmado el ticket que ya superó las 23 horas', () => {
  const now = 1_797_120_000_000;
  const job = {ticketAt: new Date(now - 23 * 60 * 60 * 1000), state: 'ticket'};
  assert.equal(receiptExpired(job, now), true);
  failExpiredReceipt(job, now);
  assert.equal(job.state, 'failed');
  assert.equal(job.receiptError, 'Recibo no disponible');
});

test('una falla de consulta no vuelve a sondear de inmediato y el recibo positivo cierra como aceptación', async () => {
  const originalFind = Delivery.find;
  const now = Date.now();
  const job = {
    _id: 'delivery-1', ticket: 'ticket-1', state: 'ticket', receiptAttempts: 0,
    ticketAt: new Date(now), createdAt: new Date(now), nextAttempt: new Date(0),
    async save() {},
  };
  Delivery.find = () => ({limit: async () => [job]});
  try {
    let called = false;
    await receipts(async () => {called = true; throw new Error('proveedor no disponible');});
    assert.equal(called, true);
    assert.equal(job.state, 'ticket');
    assert.equal(job.receiptAttempts, 1);
    assert.ok(job.nextAttempt.getTime() >= now + 30_000);
    assert.match(job.receiptError, /proveedor no disponible/);

    job.nextAttempt = new Date(0);
    const malformedAt = Date.now();
    await receipts(async () => ({data: null}));
    assert.equal(job.state, 'ticket');
    assert.equal(job.receiptAttempts, 2);
    assert.equal(job.receiptError, 'Respuesta de recibos inválida');
    assert.ok(job.nextAttempt.getTime() >= malformedAt + 60_000);

    job.nextAttempt = new Date(0);
    job.receiptError = 'error anterior';
    job.receiptAttempts = 2;
    await receipts(async (_path, body) => ({data: {[body.ids[0]]: {status: 'ok'}}}));
    assert.equal(job.state, 'provider_accepted');
    assert.equal(job.receiptAttempts, 0);
    assert.equal(job.receiptError, undefined);
  } finally {
    Delivery.find = originalFind;
  }
});

test('no consulta tickets vencidos aunque el proveedor siga fuera de servicio', async () => {
  const originalFind = Delivery.find;
  const now = Date.now();
  const job = {
    ticket: 'ticket-expired', state: 'ticket', ticketAt: new Date(now - 24 * 60 * 60 * 1000),
    createdAt: new Date(now - 24 * 60 * 60 * 1000), nextAttempt: new Date(0), async save() {},
  };
  Delivery.find = () => ({limit: async () => [job]});
  try {
    let called = false;
    await receipts(async () => {called = true; throw new Error('no debería consultar');});
    assert.equal(called, false);
    assert.equal(job.state, 'failed');
    assert.equal(job.receiptError, 'Recibo no disponible');
  } finally {
    Delivery.find = originalFind;
  }
});

test('desactiva un dispositivo cuando el recibo confirma que su token ya no existe', async () => {
  const originalFind = Delivery.find;
  const originalUpdate = Device.updateOne;
  const now = Date.now();
  const job = {
    _id: 'delivery-invalid-device', ticket: 'ticket-invalid-device', device: 'device-invalid',
    state: 'ticket', ticketAt: new Date(now), createdAt: new Date(now), nextAttempt: new Date(0),
    async save() {},
  };
  let deviceDeactivated = false;
  Delivery.find = () => ({limit: async () => [job]});
  Device.updateOne = async (filter, update) => {
    deviceDeactivated = filter._id === job.device && update.$set.active === false;
  };
  try {
    await receipts(async () => ({data: {[job.ticket]: {status: 'error', details: {error: 'DeviceNotRegistered'}}}}));
    assert.equal(job.state, 'failed');
    assert.equal(job.receiptError, 'DeviceNotRegistered');
    assert.equal(deviceDeactivated, true);
  } finally {
    Delivery.find = originalFind;
    Device.updateOne = originalUpdate;
  }
});
