const fs = require('node:fs/promises');
const path = require('node:path');
const {assertLocal, backup} = require('./backup');
const {createBackupSchedule, parseBackupTimestamp, DAY_MS, HOUR_MS} = require('./backupSchedule.cjs');

const BACKUP_NAME = /^cochaya-backup-\d{8}T\d{9}Z\.ejson$/;

async function ensurePrivateDirectory(directory) {
  await fs.mkdir(directory, {recursive: true, mode: 0o700});
  const info = await fs.lstat(directory);
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('La carpeta de respaldos debe ser un directorio real');
  if ((info.mode & 0o077) !== 0) throw new Error('La carpeta de respaldos debe tener permisos privados (700)');
}

async function findLatestBackupAt(directory) {
  const entries = await fs.readdir(directory, {withFileTypes: true});
  let latest = null;
  for (const entry of entries) {
    if (!entry.isFile() || !BACKUP_NAME.test(entry.name)) continue;
    const timestamp = parseBackupTimestamp(entry.name);
    if (timestamp !== null && (latest === null || timestamp > latest)) latest = timestamp;
  }
  return latest;
}

async function findLatestPrivateBackupAt(directory) {
  try {
    const info = await fs.lstat(directory);
    if (!info.isDirectory() || info.isSymbolicLink() || (info.mode & 0o077) !== 0) return null;
    return await findLatestBackupAt(directory);
  } catch {
    return null;
  }
}

async function pruneBackups(directory, retentionDays, now = Date.now()) {
  const cutoff = now - retentionDays * DAY_MS;
  const entries = await fs.readdir(directory, {withFileTypes: true});
  let removed = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !BACKUP_NAME.test(entry.name)) continue;
    const timestamp = parseBackupTimestamp(entry.name);
    if (timestamp !== null && timestamp < cutoff) {
      await fs.unlink(path.join(directory, entry.name));
      removed += 1;
    }
  }
  return removed;
}

function createScheduledBackupTask({db, writeGate, backgroundWriter, directory, retentionDays, logger = console, now = Date.now}) {
  return async () => {
    const iso = new Date(now()).toISOString().replace(/[-:]/g, '').replace(/\.(\d{3})Z$/, '$1Z');
    const file = path.join(directory, `cochaya-backup-${iso}.ejson`);
    await backgroundWriter.pause();
    let result;
    try {result = await writeGate.withWritesPaused(() => backup(db, file));}
    finally {backgroundWriter.resume();}
    const removed = await pruneBackups(directory, retentionDays, now());
    logger.info(`Respaldo local creado en ${file} (${result.collections} colecciones, ${result.documents} documentos); copias antiguas retiradas: ${removed}`);
  };
}

async function startScheduledBackup({db, writeGate, backgroundWriter, env = process.env, logger = console, now = Date.now, schedulerDependencies = {}}) {
  const projectRoot = path.resolve(__dirname, '../..');
  const directory = path.resolve(projectRoot, env.BACKUP_DIRECTORY || '.local/backups');
  if (env.BACKUP_SCHEDULE_ENABLED !== 'true') {
    const latest = await findLatestPrivateBackupAt(directory);
    const stop = async () => {};
    stop.getStatus = () => ({enabled: false, retentionDays: null, running: false, lastAttemptAt: null, lastSuccessAt: latest === null ? null : new Date(latest).toISOString(), lastRunStatus: 'disabled', nextRunAt: null});
    return stop;
  }
  if (env.BACKUP_SINGLE_PROCESS !== 'true') throw new Error('El respaldo programado requiere declarar BACKUP_SINGLE_PROCESS=true');
  if (typeof backgroundWriter?.pause !== 'function' || typeof backgroundWriter?.resume !== 'function') throw new Error('No se pudo coordinar el trabajador interno de avisos');
  const uri = env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cochacity';
  const databaseName = assertLocal(uri);
  if (!db || db.databaseName !== databaseName) throw new Error('La URI de respaldo debe apuntar a la base Mongo local que usa la API');

  const configuredRetention = env.BACKUP_RETENTION_DAYS === undefined ? 30 : Number(env.BACKUP_RETENTION_DAYS);
  if (!Number.isSafeInteger(configuredRetention) || configuredRetention < 1 || configuredRetention > 3650) {
    throw new Error('BACKUP_RETENTION_DAYS debe ser un entero entre 1 y 3650');
  }
  await ensurePrivateDirectory(directory);

  const schedule = createBackupSchedule({
    runBackup: createScheduledBackupTask({db,writeGate,backgroundWriter,directory,retentionDays:configuredRetention,logger,now}),
    now,
    onError: error => logger.error(`Falló el respaldo local; se reintentará en una hora: ${error.message}`),
    ...(schedulerDependencies.setTimer && {setTimer:schedulerDependencies.setTimer}),
    ...(schedulerDependencies.clearTimer && {clearTimer:schedulerDependencies.clearTimer}),
  });
  const latest = await findLatestBackupAt(directory);
  schedule.start(latest);
  logger.info(`Respaldo local diario habilitado (${databaseName}, retención ${configuredRetention} días)`);
  const stop = () => schedule.stop();
  stop.getStatus = () => ({enabled: true, retentionDays: configuredRetention, ...schedule.getStatus()});
  return stop;
}

module.exports = {startScheduledBackup, createScheduledBackupTask, ensurePrivateDirectory, findLatestBackupAt, findLatestPrivateBackupAt, pruneBackups, DAY_MS, HOUR_MS};
