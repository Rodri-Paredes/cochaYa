const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const mongoose = require('mongoose');

const uri = process.env.PERSISTENCE_TEST_URI;
if (!uri || !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/cochacity_test/.test(uri)) {
  throw new Error('Configura PERSISTENCE_TEST_URI con base local cochacity_test...');
}

const port = 5101;
const base = `http://127.0.0.1:${port}`;
let child;

async function start() {
  child = spawn(process.execPath, ['server.js'], {
    cwd: `${__dirname}/..`,
    env: {
      ...process.env,
      PORT: String(port),
      MONGODB_URI: uri,
      TEST_MEMORY_DB: 'false',
      SEED_DEMO: 'true',
      JWT_SECRET: 'persistence-test-secret',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.pipe(process.stdout);
  child.stderr.pipe(process.stderr);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      if ((await fetch(base)).ok) return;
    } catch { /* La API aún está conectando; volver a intentar. */ }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error('API no inició');
}

async function stop() {
  const current = child;
  if (!current) return;
  await new Promise(resolve => {
    current.once('exit', resolve);
    current.kill('SIGTERM');
  });
  child = null;
}

async function login() {
  const response = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'maria.garcia@email.com', password: 'password123' }),
  });
  assert.equal(response.status, 200);
  return (await response.json()).token;
}

(async () => {
  try {
    await start();
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

    // Insert a synthetic record and image directly into the isolated test DB so
    // this persistence test does not depend on the image moderation model being
    // downloaded/available. Moderation is covered by the isolated API suite.
    const User = require('../models/User');
    const Incident = require('../models/Incident');
    const user = await User.findOne({ email: 'maria.garcia@email.com' });
    assert.ok(user, 'El seed debe crear el ciudadano de prueba');
    const photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=';
    const images = await require('../lib/photos').storePhotos([photo], []);
    const title = `[DEMO] Persistencia ${Date.now()}`;
    const created = await Incident.create({
      title,
      description: 'Reporte sintético para comprobar persistencia después de reinicio',
      category: 'potholes',
      latitude: -17.3895,
      longitude: -66.1568,
      location: { type: 'Point', coordinates: [-66.1568, -17.3895] },
      images,
      image: images[0],
      reportedBy: user._id,
      history: [{ event: 'created', status: 'pending', note: 'Registro para persistencia', changedBy: user._id }],
    });
    const expectedHistoryLength = created.history.length;

    await mongoose.disconnect();
    await stop();
    await start();

    const token = await login();
    const response = await fetch(`${base}/api/incidents/${created._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(response.status, 200);
    const restored = await response.json();
    assert.equal(restored.title, title);
    assert.deepEqual(restored.images, [photo]);
    assert.equal(restored.history.length, expectedHistoryLength);
    console.log('PASS persistencia: incidencia, fotografía GridFS e historial conservados tras reiniciar API');
  } finally {
    if (mongoose.connection.readyState) await mongoose.disconnect();
    if (child) await stop();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
