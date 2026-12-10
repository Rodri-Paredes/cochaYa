const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { once } = require('node:events');
const { mkdirSync, writeFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'local-performance-secret';

const users = Number(process.env.PERF_USERS || 30);
const recordCount = Number(process.env.PERF_RECORDS || 10_000);
const warmupMs = Number(process.env.PERF_WARMUP_MS || 120_000);
const measurementMs = Number(process.env.PERF_MEASURE_MS || 600_000);
const fullProtocol = users === 30 && recordCount === 10_000 && warmupMs === 120_000 && measurementMs === 600_000;

function percentile95(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.ceil(sorted.length * 0.95) - 1] : null;
}

async function runWindow(operation, durationMs, collectSamples) {
  const startedAt = new Date().toISOString();
  const deadline = Date.now() + durationMs;
  const samples = [];
  let requests = 0;
  let errors = 0;

  await Promise.all(Array.from({ length: users }, async () => {
    while (Date.now() < deadline) {
      const started = performance.now();
      try {
        const ok = await operation();
        if (!ok) errors += 1;
      } catch {
        errors += 1;
      }
      requests += 1;
      if (collectSamples) samples.push(performance.now() - started);
    }
  }));

  return {
    startedAt,
    elapsedMs: Date.now() - deadline + durationMs,
    requests,
    errors,
    p95ms: percentile95(samples),
    maxMs: samples.length ? samples.reduce((maximum, value) => Math.max(maximum, value), 0) : null,
  };
}

async function runScenario(name, operation) {
  const warmup = await runWindow(operation, warmupMs, false);
  const measurement = await runWindow(operation, measurementMs, true);
  return { name, concurrentUsers: users, warmup, measurement };
}

(async () => {
  let db;
  let server;
  try {
    db = await MongoMemoryServer.create();
    await mongoose.connect(db.getUri());
    const Incident = require('../models/Incident');
    const User = require('../models/User');
    await Incident.init();
    const user = await User.create({ name: 'Carga local', email: 'load@example.test', password: 'test12345', role: 'admin' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '2h' });

    const records = Array.from({ length: recordCount }, (_, n) => ({
      title: `[DEMO CARGA] ${n}`,
      description: 'Incidencia sintética para medición de rendimiento',
      category: n % 2 ? 'potholes' : 'street_lights',
      status: 'pending',
      priority: 'medium',
      latitude: -17.3895 + (n % 100) * 0.0001,
      longitude: -66.1568 + Math.floor(n / 100) * 0.0001,
      location: {
        type: 'Point',
        coordinates: [-66.1568 + Math.floor(n / 100) * 0.0001, -17.3895 + (n % 100) * 0.0001],
      },
      reportedBy: user._id,
      notificationsPending: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      history: [],
      images: [],
    }));
    await Incident.insertMany(records);

    server = require('../server').listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const headers = { Authorization: `Bearer ${token}` };
    const listOperation = async () => {
      const response = await fetch(`${base}/incidents?view=summary&page=1&limit=30`, { headers, signal: AbortSignal.timeout(30_000) });
      await response.arrayBuffer();
      return response.ok;
    };
    const nearbyOperation = async () => {
      const response = await fetch(`${base}/incidents/nearby?latitude=-17.3895&longitude=-66.1568&category=potholes&radius=30`, { headers, signal: AbortSignal.timeout(30_000) });
      await response.arrayBuffer();
      return response.ok;
    };
    const geospatialOperation = async () => {
      const matches = await Incident.find({
        category: 'potholes',
        location: { $near: { $geometry: { type: 'Point', coordinates: [-66.1568, -17.3895] }, $maxDistance: 30 } },
      }).select('title category status latitude longitude createdAt').lean();
      return matches.length > 0;
    };

    const results = [];
    results.push(await runScenario('listado_api', listOperation));
    results.push(await runScenario('proximidad_http_diagnostico', nearbyOperation));
    results.push(await runScenario('consulta_geoespacial_servidor', geospatialOperation));

    const host = os.cpus()[0]?.model || 'desconocido';
    const result = {
      at: new Date().toISOString(),
      protocolComplete: fullProtocol,
      configuration: { users, records: recordCount, warmupMs, measurementMs, sampleHasPhotos: false },
      environment: { node: process.version, platform: process.platform, architecture: process.arch, cpu: host, cpuCount: os.cpus().length },
      database: 'MongoMemoryServer aislado temporal',
      results,
      targets: { listP95ms: 2_000, geospatialQueryP95ms: 250 },
    };

    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const evidenceDirectory = path.resolve(__dirname, '../../docs/evidencias');
    const evidencePath = path.join(evidenceDirectory, `rendimiento-${stamp}.json`);
    mkdirSync(evidenceDirectory, { recursive: true });
    writeFileSync(evidencePath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
    console.log(JSON.stringify({ ...result, evidence: path.relative(path.resolve(__dirname, '../..'), evidencePath) }, null, 2));

    const list = results[0].measurement;
    const spatial = results[2].measurement;
    assert.equal(fullProtocol, true, 'La configuración no cumple la duración/concurrencia/datos exigidos por el protocolo');
    assert.equal(results.reduce((total, item) => total + item.warmup.errors + item.measurement.errors, 0), 0, 'Hubo solicitudes fallidas durante calentamiento o medición');
    assert.ok(list.p95ms <= 2_000, `p95 del listado ${list.p95ms} ms excede 2000 ms`);
    assert.ok(spatial.p95ms <= 250, `p95 de consulta geoespacial ${spatial.p95ms} ms excede 250 ms`);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
    if (db) await db.stop();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
