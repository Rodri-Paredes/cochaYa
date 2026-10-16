const assert = require('node:assert/strict');
const {MongoMemoryServer} = require('mongodb-memory-server');
const mongoose = require('mongoose');
const {mkdtemp, readdir, rm, stat, writeFile} = require('node:fs/promises');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {restore, assertLocal} = require('../lib/backup');
const {startScheduledBackup} = require('../lib/backupScheduler');
const {createBackupWriteGate} = require('../lib/backupWriteGate.cjs');

(async () => {
  let server, temp, stopScheduler;
  try {
    server = await MongoMemoryServer.create();
    const sourceUri = server.getUri('cochacity_test_recovery_source');
    assert.equal(assertLocal(sourceUri), 'cochacity_test_recovery_source');
    await mongoose.connect(sourceUri);

    const Incident = require('../models/Incident');
    const User = require('../models/User');
    await Incident.init();
    const user = await User.create({name: 'Prueba respaldo', email: 'backup@example.test', password: 'test12345'});
    const photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=';
    const refs = await require('../lib/photos').storePhotos([photo], []);
    const incident = await Incident.create({
      title: '[DEMO] Respaldo', description: 'Prueba de restauración aislada', category: 'potholes',
      latitude: -17.3895, longitude: -66.1568,
      location: {type: 'Point', coordinates: [-66.1568, -17.3895]},
      reportedBy: user._id, images: refs,
      history: [{status: 'pending', changedBy: user._id, note: 'Registro para recuperación'}],
    });
    const original = await require('../lib/photos').hydrate(incident);

    temp = await mkdtemp(join(tmpdir(), 'cocha-backup-'));
    const directory = join(temp, 'scheduled');
    const events = [];
    let resolveBackup;
    const backupResult = new Promise(resolve => {resolveBackup = resolve;});
    const writeGate = createBackupWriteGate();
    const withWritesPaused = writeGate.withWritesPaused;
    writeGate.withWritesPaused = (operation, options) => {
      events.push('writes-paused');
      return withWritesPaused(operation, options);
    };
    const environment = {
      BACKUP_SCHEDULE_ENABLED: 'true',
      BACKUP_SINGLE_PROCESS: 'true',
      BACKUP_DIRECTORY: directory,
      BACKUP_RETENTION_DAYS: '30',
      MONGODB_URI: sourceUri,
    };

    stopScheduler = await startScheduledBackup({
      db: mongoose.connection.db,
      writeGate,
      backgroundWriter: {
        pause: async () => {events.push('notifications-paused');},
        resume: () => {events.push('notifications-resumed');},
      },
      env: environment,
      logger: {
        info(message) {if (message.startsWith('Respaldo local creado')) resolveBackup({message});},
        error(error) {resolveBackup({error});},
      },
    });

    let backupTimeout;
    const scheduled = await Promise.race([
      backupResult,
      new Promise(resolve => {backupTimeout = setTimeout(() => resolve({error: new Error('El respaldo programado no terminó en 15 segundos')}), 15000);}),
    ]);
    clearTimeout(backupTimeout);
    if (scheduled.error) throw scheduled.error;
    await stopScheduler();
    stopScheduler = undefined;

    const files = await readdir(directory);
    assert.equal(files.length, 1);
    assert.match(files[0], /^cochaya-backup-\d{8}T\d{9}Z\.ejson$/);
    const file = join(directory, files[0]);
    const directoryMode = (await stat(directory)).mode & 0o777;
    const fileMode = (await stat(file)).mode & 0o777;
    assert.equal(directoryMode, 0o700);
    assert.equal(fileMode, 0o600);
    assert.deepEqual(events, ['notifications-paused', 'writes-paused', 'notifications-resumed']);

    const target = mongoose.connection.client.db('cochacity_test_recovery_restored');
    const start = performance.now();
    const result = await restore(target, file);
    const durationMs = performance.now() - start;
    const restored = await target.collection('incidents').findOne({_id: incident._id});
    assert.equal(restored.title, incident.title);
    assert.equal(String(restored.history[0].changedBy), String(user._id));

    const chunks = [];
    const bucket = new mongoose.mongo.GridFSBucket(target, {bucketName: 'evidence'});
    for await (const chunk of bucket.openDownloadStream(new mongoose.Types.ObjectId(refs[0].slice(7)))) chunks.push(chunk);
    assert.equal(Buffer.concat(chunks).toString('base64'), original.images[0].split(',')[1]);

    const account = await target.collection('users').findOne({_id: user._id});
    assert.ok(await require('bcryptjs').compare('test12345', account.password));
    assert.ok((await target.collection('incidents').indexes()).some(index => index.key.location === '2dsphere'));
    await assert.rejects(() => restore(target, file), /vacía/);
    assert.throws(() => assertLocal('mongodb://example.com:27017/cochacity_demo'), /locales/);

    const output = {
      at: new Date().toISOString(),
      ...result,
      durationMs,
      scheduledFile: files[0],
      backupDirectoryMode: `0${directoryMode.toString(8)}`,
      backupFileMode: `0${fileMode.toString(8)}`,
      coordination: events,
      checks: [
        'El programador creó una copia real desde MongoDB temporal aislado',
        'Carpeta 0700 y archivo EJSON 0600',
        'Pausa y reanudación del trabajador interno de avisos alrededor de la copia',
        'Reporte e historial recuperados desde la copia programada',
        'Fotografía GridFS recuperada byte a byte',
        'Contraseña cifrada operativa e índice geoespacial recuperado',
        'Destino no vacío y URI remota rechazados',
      ],
      limitations: 'La prueba usa MongoDB temporal de recuperación, no la base ni el sistema de archivos de respaldo del usuario. No demuestra almacenamiento fuera del host, supervisión diaria ni RPO/RTO de piloto.',
    };
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const evidence = join(__dirname, '../../docs/evidencias', `recuperacion-${stamp}.json`);
    await writeFile(evidence, JSON.stringify(output, null, 2), {flag: 'wx'});
    console.log(JSON.stringify({...output, evidence}, null, 2));
  } finally {
    if (stopScheduler) await stopScheduler();
    await mongoose.disconnect();
    if (server) await server.stop();
    if (temp) await rm(temp, {recursive: true, force: true});
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
