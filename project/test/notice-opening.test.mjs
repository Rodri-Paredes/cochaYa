import assert from 'node:assert/strict';
import test from 'node:test';
import {openAuthorizedNotice} from '../src/lib/noticeOpening.ts';

test('consulta la incidencia antes de marcar leído y navega al completar ambos pasos', async () => {
  const calls = [];
  await openAuthorizedNotice({
    expectedIncidentId: 'case-1',
    loadIncident: async () => {calls.push('detail'); return {_id: 'case-1'};},
    markRead: async () => calls.push('read'),
    navigate: () => calls.push('navigate'),
  });
  assert.deepEqual(calls, ['detail', 'read', 'navigate']);
});

test('un error de detalle no marca leído ni navega', async () => {
  const calls = [];
  await assert.rejects(openAuthorizedNotice({
    expectedIncidentId: 'case-1',
    loadIncident: async () => {calls.push('detail'); throw Error('detalle denegado');},
    markRead: async () => calls.push('read'),
    navigate: () => calls.push('navigate'),
  }), /detalle denegado/);
  assert.deepEqual(calls, ['detail']);
});

test('un error de lectura conserva la posibilidad de reintentar y no navega', async () => {
  const calls = [];
  await assert.rejects(openAuthorizedNotice({
    expectedIncidentId: 'case-1',
    loadIncident: async () => {calls.push('detail'); return {_id: 'case-1'};},
    markRead: async () => {calls.push('read'); throw Error('lectura no confirmada');},
    navigate: () => calls.push('navigate'),
  }), /lectura no confirmada/);
  assert.deepEqual(calls, ['detail', 'read']);
});

test('no marca leído ni navega si el detalle está vacío o carece de identificador', async () => {
  for (const incident of [null, undefined, {}, {_id: ''}, {_id: 'case-other'}]) {
    const calls = [];
    await assert.rejects(openAuthorizedNotice({
      expectedIncidentId: 'case-1',
      loadIncident: async () => {calls.push('detail'); return incident;},
      markRead: async () => calls.push('read'),
      navigate: () => calls.push('navigate'),
    }), /No se confirmó la incidencia/);
    assert.deepEqual(calls, ['detail']);
  }
});
