const assert = require('node:assert/strict');
const test = require('node:test');
const {createBackupSchedule, parseBackupTimestamp, DAY_MS, HOUR_MS} = require('../lib/backupSchedule.cjs');
const {findLatestBackupAt, pruneBackups, ensurePrivateDirectory, createScheduledBackupTask, startScheduledBackup} = require('../lib/backupScheduler');
const {chmod, mkdtemp, readdir, rm, writeFile} = require('node:fs/promises');
const {join} = require('node:path');
const {tmpdir} = require('node:os');

function fakeTimers() {
  let nextId = 0;
  const timers = new Map();
  return {
    timers,
    setTimer(fn, delay) {const id = ++nextId; timers.set(id, {fn, delay}); return id;},
    clearTimer(id) {timers.delete(id);},
    async fireNext() {const [id, timer] = timers.entries().next().value; timers.delete(id); await timer.fn(); return timer;},
  };
}

test('programa una copia inmediata si no hay respaldo previo y luego cada 24 horas', async () => {
  const clock = fakeTimers();
  let now = 1000;
  let runs = 0;
  const schedule = createBackupSchedule({runBackup: async () => {runs += 1;}, now: () => now, ...clock});
  schedule.start(null);
  assert.equal([...clock.timers.values()][0].delay, 0);
  assert.deepEqual(schedule.getStatus(), {running:false,lastAttemptAt:null,lastSuccessAt:null,lastRunStatus:'never',nextRunAt:new Date(now).toISOString()});
  await clock.fireNext();
  assert.equal(runs, 1);
  assert.equal([...clock.timers.values()][0].delay, DAY_MS);
  assert.equal(schedule.getStatus().lastRunStatus, 'succeeded');
  assert.equal(schedule.getStatus().lastSuccessAt, new Date(now).toISOString());
  assert.equal(schedule.getStatus().nextRunAt, new Date(now+DAY_MS).toISOString());
  now += DAY_MS;
  await clock.fireNext();
  assert.equal(runs, 2);
  await schedule.stop();
  assert.equal(clock.timers.size, 0);
});

test('programa la próxima copia según la última exitosa y reintenta fallos en una hora', async () => {
  const clock = fakeTimers();
  const now = Date.UTC(2026, 9, 16, 12);
  const errors = [];
  let fail = true;
  const schedule = createBackupSchedule({
    runBackup: async () => {if (fail) throw Error('disco temporalmente lleno');},
    now: () => now,
    onError: error => errors.push(error.message),
    ...clock,
  });
  schedule.start(now - HOUR_MS);
  assert.equal([...clock.timers.values()][0].delay, DAY_MS - HOUR_MS);
  await clock.fireNext();
  assert.deepEqual(errors, ['disco temporalmente lleno']);
  assert.equal([...clock.timers.values()][0].delay, HOUR_MS);
  assert.equal(schedule.getStatus().lastRunStatus, 'failed');
  assert.equal(schedule.getStatus().lastAttemptAt, new Date(now).toISOString());
  fail = false;
  await clock.fireNext();
  assert.equal(schedule.getStatus().lastRunStatus, 'succeeded');
  assert.equal([...clock.timers.values()][0].delay, DAY_MS);
  await schedule.stop();
});

test('detener el programador limpia el timer y espera una copia en curso', async () => {
  const clock = fakeTimers();
  let finishBackup;
  let stopped = false;
  const schedule = createBackupSchedule({runBackup: () => new Promise(resolve => {finishBackup = resolve;}), ...clock});
  schedule.start();
  const running = clock.fireNext();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(schedule.getStatus().running, true);
  assert.equal(schedule.getStatus().nextRunAt, null);
  const stopping = schedule.stop().then(() => {stopped = true;});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stopped, false);
  finishBackup();
  await Promise.all([running, stopping]);
  assert.equal(stopped, true);
  assert.equal(schedule.getStatus().running, false);
  assert.equal(clock.timers.size, 0);
});

test('reconoce solo nombres de respaldo válidos y devuelve su instante UTC', () => {
  const expected = Date.UTC(2026, 9, 16, 12, 34, 56, 789);
  assert.equal(parseBackupTimestamp('cochaya-backup-20261016T123456789Z.ejson'), expected);
  assert.equal(parseBackupTimestamp('cochaya-backup-20261316T123456789Z.ejson'), null);
  assert.equal(parseBackupTimestamp('cochaya-backup-20261016T123456789Z.ejson.tmp'), null);
});

test('retención elimina únicamente respaldos propios vencidos y conserva la copia más reciente', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-backup-retention-'));
  const now = Date.UTC(2026, 9, 16, 12);
  const filename = timestamp => `cochaya-backup-${new Date(timestamp).toISOString().replace(/[-:]/g, '').replace(/\.(\d{3})Z$/, '$1Z')}.ejson`;
  const oldFile = filename(now - 31 * DAY_MS);
  const recentFile = filename(now - DAY_MS);
  try {
    await writeFile(join(directory, oldFile), 'old');
    await writeFile(join(directory, recentFile), 'recent');
    await writeFile(join(directory, 'notes.ejson'), 'unrelated');
    assert.equal(await findLatestBackupAt(directory), now - DAY_MS);
    assert.equal(await pruneBackups(directory, 30, now), 1);
    assert.deepEqual((await readdir(directory)).sort(), ['cochaya-backup-20261015T120000000Z.ejson', 'notes.ejson']);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test('solo activa el programador si se declara una instancia local de proceso único', async () => {
  const base = {db: {databaseName: 'cochacity_demo'}, writeGate: {}, backgroundWriter: {pause: async () => {}, resume: () => {}}};
  await assert.rejects(startScheduledBackup({...base, env: {BACKUP_SCHEDULE_ENABLED: 'true'}}), /BACKUP_SINGLE_PROCESS=true/);
  await assert.rejects(startScheduledBackup({...base, env: {BACKUP_SCHEDULE_ENABLED: 'true', BACKUP_SINGLE_PROCESS: 'true', MONGODB_URI: 'mongodb+srv://remote/db'}}), /Solo se permiten bases locales/);
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-disabled-backup-status-'));
  const now = Date.UTC(2026, 9, 16, 12);
  const filename = `cochaya-backup-${new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.(\d{3})Z$/, '$1Z')}.ejson`;
  try {
    await writeFile(join(directory, filename), 'synthetic backup');
    const stop = await startScheduledBackup({...base, env: {BACKUP_SCHEDULE_ENABLED: 'false', BACKUP_DIRECTORY: directory}});
    assert.equal(stop.getStatus().enabled, false);
    assert.equal(stop.getStatus().lastSuccessAt, new Date(now).toISOString());
    await stop();
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test('la tarea programada pausa el trabajador y las escrituras, publica copia y agenda la siguiente', async () => {
  const parent = await mkdtemp(join(tmpdir(), 'cochaya-scheduled-backup-'));
  const directory = join(parent, 'copies');
  const clock = fakeTimers();
  const now = Date.UTC(2026, 9, 16, 12, 34, 56, 789);
  const events = [];
  const logs = [];
  const db = {
    databaseName: 'cochacity_demo',
    listCollections: () => ({toArray: async () => [{name: 'reports'}]}),
    collection: () => ({
      find: () => ({toArray: async () => [{_id: 'synthetic', title: 'Caso de prueba'}]}),
      indexes: async () => [{name: '_id_', key: {_id: 1}}],
    }),
  };
  const env = {
    BACKUP_SCHEDULE_ENABLED: 'true', BACKUP_SINGLE_PROCESS: 'true',
    BACKUP_DIRECTORY: directory, BACKUP_RETENTION_DAYS: '30',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/cochacity_demo',
  };
  try {
    const stop = await startScheduledBackup({
      db,
      writeGate: {withWritesPaused: async operation => {events.push('writes-paused'); return operation();}},
      backgroundWriter: {pause: async () => {events.push('worker-paused');}, resume: () => events.push('worker-resumed')},
      env, now: () => now, logger: {info: message => logs.push(message), error: error => logs.push(String(error))},
      schedulerDependencies: clock,
    });
    assert.equal([...clock.timers.values()][0].delay, 0);
    await clock.fireNext();
    assert.deepEqual(events, ['worker-paused', 'writes-paused', 'worker-resumed']);
    assert.deepEqual(await readdir(directory), ['cochaya-backup-20261016T123456789Z.ejson']);
    assert.match(logs[0], /Respaldo local diario habilitado/);
    assert.match(logs[1], /cochaya-backup-20261016T123456789Z.ejson.*1 colecciones, 1 documentos/);
    assert.equal([...clock.timers.values()][0].delay, DAY_MS);
    await stop();
  } finally {
    await rm(parent, {recursive: true, force: true});
  }
});

test('reanuda el trabajador y las escrituras si la lectura Mongo del respaldo falla', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-backup-failure-'));
  const events = [];
  const runBackup = createScheduledBackupTask({
    db: {databaseName: 'cochacity_demo', listCollections: () => {throw Error('lectura Mongo fallida');}},
    writeGate: {withWritesPaused: async operation => {events.push('writes-paused'); return operation();}},
    backgroundWriter: {pause: async () => {events.push('worker-paused');}, resume: () => events.push('worker-resumed')},
    directory, retentionDays: 30, logger: {info: () => {}}, now: () => Date.UTC(2026, 9, 16),
  });
  try {
    await assert.rejects(runBackup(), /lectura Mongo fallida/);
    assert.deepEqual(events, ['worker-paused', 'writes-paused', 'worker-resumed']);
    assert.deepEqual(await readdir(directory), []);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test('rechaza carpetas de respaldos con permisos de lectura para terceros', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-backup-permissions-'));
  try {
    await chmod(directory, 0o755);
    await assert.rejects(ensurePrivateDirectory(directory), /permisos privados/);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});
