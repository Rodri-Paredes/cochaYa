const assert = require('node:assert/strict');
const test = require('node:test');
const {summarizeBackupStatus, DAY_MS} = require('../lib/backupStatus.cjs');

const now = Date.UTC(2026, 9, 16, 12);

test('resume el programador deshabilitado sin inventar una copia exitosa', () => {
  assert.deepEqual(summarizeBackupStatus({enabled:false,lastRunStatus:'disabled'}, now), {
    enabled:false,health:'disabled',running:false,lastAttemptAt:null,lastSuccessAt:null,lastRunStatus:'disabled',nextRunAt:null,retentionDays:null,
  });
});

test('distingue primera ejecución, copia reciente y copia atrasada', () => {
  assert.equal(summarizeBackupStatus({enabled:true,lastRunStatus:'never'}, now).health, 'stale');
  assert.equal(summarizeBackupStatus({enabled:true,lastSuccessAt:new Date(now-DAY_MS+1).toISOString(),lastRunStatus:'succeeded'}, now).health, 'recent');
  assert.equal(summarizeBackupStatus({enabled:true,lastSuccessAt:new Date(now-DAY_MS).toISOString(),lastRunStatus:'succeeded'}, now).health, 'stale');
  assert.equal(summarizeBackupStatus({enabled:true,lastSuccessAt:new Date(now-DAY_MS-1).toISOString(),lastRunStatus:'succeeded'}, now).health, 'stale');
});

test('prioriza ejecución en curso y avisa de un intento fallido', () => {
  assert.equal(summarizeBackupStatus({enabled:true,running:true,lastRunStatus:'running'}, now).health, 'running');
  assert.equal(summarizeBackupStatus({enabled:true,lastSuccessAt:new Date(now).toISOString(),lastRunStatus:'failed'}, now).health, 'failed');
});

test('normaliza fechas, retención y respuesta sin rutas ni mensajes internos', () => {
  const result = summarizeBackupStatus({
    enabled:true,lastAttemptAt:'2026-10-16T11:00:00-04:00',lastSuccessAt:'invalid',nextRunAt:'2026-10-16T13:00:00Z',
    lastRunStatus:'secreto',retentionDays:30,directory:'/private/path',error:'database password',
  }, now);
  assert.deepEqual(result, {
    enabled:true,health:'stale',running:false,lastAttemptAt:'2026-10-16T15:00:00.000Z',lastSuccessAt:null,lastRunStatus:'never',
    nextRunAt:'2026-10-16T13:00:00.000Z',retentionDays:30,
  });
  assert.equal('directory' in result, false);
  assert.equal('error' in result, false);
});
