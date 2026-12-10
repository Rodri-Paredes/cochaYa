'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {submitConfirmedReport, summarizeConfirmedReport, CONFIRMATION_ERROR} = require('../reportSubmission.cjs');

test('el reporte confirmado aparece en la lista sin retener fotos codificadas ni historial', () => {
  const created = {_id: 'incident-1', title: 'Bache en avenida', status: 'pending', category: 'potholes', latitude: -17.39, longitude: -66.15, __v: 0, images: ['data:image/jpeg;base64,pesada'], image: 'data:image/jpeg;base64,pesada', history: [{evidence: ['data:image/jpeg;base64,pesada']}]};
  const summary = summarizeConfirmedReport(created);
  assert.equal(summary._id, created._id);
  assert.equal(summary.title, created.title);
  assert.equal(summary.status, 'pending');
  assert.equal(summary.latitude, created.latitude);
  assert.equal(summary.longitude, created.longitude);
  assert.equal('images' in summary, false);
  assert.equal('image' in summary, false);
  assert.equal('history' in summary, false);
  assert.equal(created.images.length, 1);
});

test('confirma por _id y no espera a que se actualicen lista y avisos', async () => {
  let confirmed;
  let startRefresh;
  const refreshing = new Promise(resolve => {startRefresh = resolve;});
  const created = await submitConfirmedReport({
    payload: {operationKey: 'stable-key'},
    create: async payload => ({_id: 'incident-1', operationKey: payload.operationKey}),
    onConfirmed: report => {confirmed = report._id;},
    refresh: () => {startRefresh(); return new Promise(() => {});},
  });

  await refreshing;
  assert.equal(created._id, 'incident-1');
  assert.equal(confirmed, 'incident-1');
});

test('un fallo de red conserva el formulario y la clave y no inicia otra operación', async () => {
  const payload = Object.freeze({title: 'Bache en avenida', operationKey: 'retry-same-key'});
  let confirmations = 0;
  let refreshes = 0;
  const seenKeys = [];

  await assert.rejects(submitConfirmedReport({
    payload,
    create: async body => {seenKeys.push(body.operationKey); throw new TypeError('Network request failed');},
    onConfirmed: () => {confirmations += 1;},
    refresh: () => {refreshes += 1;},
  }), /Network request failed/);

  assert.deepEqual(payload, {title: 'Bache en avenida', operationKey: 'retry-same-key'});
  assert.deepEqual(seenKeys, ['retry-same-key']);
  assert.equal(confirmations, 0);
  assert.equal(refreshes, 0);
});

test('una respuesta sin identificador no confirma ni limpia el borrador', async () => {
  const payload = Object.freeze({description: 'La calle está inundada', operationKey: 'uncertain-key'});
  let confirmed = false;
  await assert.rejects(submitConfirmedReport({
    payload,
    create: async () => ({title: 'La calle está inundada'}),
    onConfirmed: () => {confirmed = true;},
  }), error => error.message === CONFIRMATION_ERROR && error.outcomeUnknown === true);
  assert.deepEqual(payload, {description: 'La calle está inundada', operationKey: 'uncertain-key'});
  assert.equal(confirmed, false);
});

test('el reintento explícito usa la misma clave y confirma una sola vez', async () => {
  const payload = Object.freeze({title: 'Bache sobre la calle', operationKey: 'one-operation-key'});
  const seenKeys = [];
  let calls = 0;
  let confirmations = 0;
  const create = async body => {
    seenKeys.push(body.operationKey);
    calls += 1;
    if (calls === 1) throw Object.assign(new Error('deadline'), {name: 'TimeoutError'});
    return {_id: 'incident-after-retry'};
  };
  const attempt = () => submitConfirmedReport({payload, create, onConfirmed: () => {confirmations += 1;}});

  await assert.rejects(attempt(), error => error.name === 'TimeoutError');
  await attempt();

  assert.deepEqual(seenKeys, ['one-operation-key', 'one-operation-key']);
  assert.equal(confirmations, 1);
});
