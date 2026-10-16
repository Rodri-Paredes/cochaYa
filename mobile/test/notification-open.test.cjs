const assert = require('node:assert/strict');
const test = require('node:test');
const {completeNotificationOpen, openNotificationIncident} = require('../notificationOpen.cjs');

test('consulta el caso antes de marcar leído y evita procesar dos veces el mismo push', async () => {
  const handledResponses = new Set();
  const calls = [];
  const args = {
    responseId: 'push-1', incidentId: 'case-1', notificationId: 'notice-1', handledResponses,
    openIncident: async id => {calls.push(`open:${id}`); return {_id: id};},
    markRead: async id => calls.push(`read:${id}`),
    refresh: async () => calls.push('refresh'),
  };

  assert.equal(await openNotificationIncident(args), true);
  assert.equal(await openNotificationIncident(args), false);
  assert.deepEqual(calls, ['open:case-1', 'read:notice-1', 'refresh']);
});

test('un fallo al cargar el caso libera el push para reintentarlo y no marca leído', async () => {
  const handledResponses = new Set();
  const calls = [];
  const args = {
    responseId: 'push-2', incidentId: 'case-2', notificationId: 'notice-2', handledResponses,
    openIncident: async () => {calls.push('open'); if (calls.length === 1) throw Error('sin conexión'); return {_id: 'case-2'};},
    markRead: async () => calls.push('read'),
    refresh: async () => calls.push('refresh'),
  };

  await assert.rejects(openNotificationIncident(args), /sin conexión/);
  assert.equal(handledResponses.has('push-2'), false);
  assert.equal(await openNotificationIncident(args), true);
  assert.deepEqual(calls, ['open', 'open', 'read', 'refresh']);
});

test('una selección de detalle que quedó obsoleta no marca leído y puede reintentarse', async () => {
  const handledResponses = new Set();
  const calls = [];
  const args = {
    responseId: 'push-3', incidentId: 'case-3', notificationId: 'notice-3', handledResponses,
    openIncident: async () => {calls.push('open'); return undefined;},
    markRead: async () => calls.push('read'),
    refresh: async () => calls.push('refresh'),
  };

  assert.equal(await openNotificationIncident(args), false);
  assert.equal(handledResponses.has('push-3'), false);
  args.openIncident = async () => ({_id: 'case-3'});
  assert.equal(await openNotificationIncident(args), true);
  assert.deepEqual(calls, ['open', 'read', 'refresh']);
});

test('la apertura desde la bandeja Expo no marca leído si otra selección vuelve obsoleto el detalle', async () => {
  const calls = [];
  const opened = await completeNotificationOpen({
    incidentId: 'case-5', notificationId: 'notice-5',
    openIncident: async () => {calls.push('detail'); return undefined;},
    markRead: async () => calls.push('read'),
    refresh: async () => calls.push('refresh'),
  });
  assert.equal(opened, false);
  assert.deepEqual(calls, ['detail']);
});

test('el push informa y puede reintentarse si el servidor devuelve otro caso', async () => {
  const handledResponses = new Set();
  const calls = [];
  const args = {
    responseId: 'push-wrong-case', incidentId: 'case-1', notificationId: 'notice-1', handledResponses,
    openIncident: async id => {calls.push(`open:${id}`); return {_id: 'case-2'};},
    markRead: async id => calls.push(`read:${id}`),
    refresh: async () => calls.push('refresh'),
  };

  await assert.rejects(openNotificationIncident(args), /No se confirmó la incidencia vinculada/);
  assert.equal(handledResponses.has('push-wrong-case'), false);
  assert.deepEqual(calls, ['open:case-1']);
});

test('un fallo al marcar leído libera el push para reintentar sin perder el aviso', async () => {
  const handledResponses = new Set();
  let failOnce = true;
  const calls = [];
  const args = {
    responseId: 'push-4', incidentId: 'case-4', notificationId: 'notice-4', handledResponses,
    openIncident: async id => {calls.push(`open:${id}`); return {_id: id};},
    markRead: async id => {calls.push(`read:${id}`); if (failOnce) {failOnce = false; throw Error('lectura no confirmada');}},
    refresh: async () => calls.push('refresh'),
  };

  await assert.rejects(openNotificationIncident(args), /lectura no confirmada/);
  assert.equal(handledResponses.has('push-4'), false);
  assert.equal(await openNotificationIncident(args), true);
  assert.deepEqual(calls, ['open:case-4', 'read:notice-4', 'open:case-4', 'read:notice-4', 'refresh']);
});
