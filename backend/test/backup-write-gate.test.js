const assert = require('node:assert/strict');
const {EventEmitter} = require('node:events');
const test = require('node:test');
const {createBackupWriteGate} = require('../lib/backupWriteGate.cjs');

function response() {
  const res = new EventEmitter();
  res.statusCode = 200;
  res.headers = {};
  res.set = (name, value) => {res.headers[name] = value; return res;};
  res.status = code => {res.statusCode = code; return res;};
  res.json = value => {res.body = value; return res;};
  return res;
}

test('durante la copia deja pasar consultas y devuelve 503 reintentable para escrituras', async () => {
  const gate = createBackupWriteGate();
  let release;
  const backup = gate.withWritesPaused(() => new Promise(resolve => {release = resolve;}));
  const readResponse = response();
  let readNext = false;
  gate.middleware({method: 'GET'}, readResponse, () => {readNext = true;});
  assert.equal(readNext, true);
  const writeResponse = response();
  let writeNext = false;
  gate.middleware({method: 'POST'}, writeResponse, () => {writeNext = true;});
  assert.equal(writeNext, false);
  assert.equal(writeResponse.statusCode, 503);
  assert.equal(writeResponse.headers['Retry-After'], '60');
  assert.match(writeResponse.body.message, /respaldo/);
  release();
  await backup;
});

test('espera que terminen las escrituras activas antes de ejecutar el respaldo', async () => {
  const gate = createBackupWriteGate();
  const activeResponse = response();
  let writeStarted = false;
  gate.middleware({method: 'PATCH'}, activeResponse, () => {writeStarted = true;});
  assert.equal(writeStarted, true);
  let backupStarted = false;
  const backup = gate.withWritesPaused(async () => {backupStarted = true;});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(backupStarted, false);
  const duringBackup = response();
  gate.middleware({method: 'DELETE'}, duringBackup, () => {throw Error('no debe aceptar escrituras nuevas');});
  assert.equal(duringBackup.statusCode, 503);
  activeResponse.emit('finish');
  await backup;
  assert.equal(backupStarted, true);
  const afterBackup = response();
  gate.middleware({method: 'POST'}, afterBackup, () => {writeStarted = true;});
  assert.equal(writeStarted, true);
  afterBackup.emit('finish');
});

test('si una escritura no termina a tiempo, no copia y vuelve a aceptar escrituras', async () => {
  const gate = createBackupWriteGate();
  const pendingResponse = response();
  gate.middleware({method: 'POST'}, pendingResponse, () => {});
  let backupStarted = false;
  await assert.rejects(gate.withWritesPaused(async () => {backupStarted = true;}, {drainTimeoutMs: 5}), /no terminaron/);
  assert.equal(backupStarted, false);
  const nextResponse = response();
  let accepted = false;
  gate.middleware({method: 'PUT'}, nextResponse, () => {accepted = true;});
  assert.equal(accepted, true);
  nextResponse.emit('close');
  pendingResponse.emit('finish');
});

test('no ejecuta dos respaldos simultáneamente', async () => {
  const gate = createBackupWriteGate();
  let release;
  const backup = gate.withWritesPaused(() => new Promise(resolve => {release = resolve;}));
  await assert.rejects(gate.withWritesPaused(async () => {}), /Ya hay un respaldo/);
  release();
  await backup;
});
