const {spawn} = require('node:child_process');
const {mkdirSync, readFileSync, writeFileSync, existsSync} = require('node:fs');
const {resolve} = require('node:path');
const {MongoClient} = require('../backend/node_modules/mongodb');
const {isExpectedMongo, isCochaYaApi, isCochaYaWeb} = require('./start-local-contract.cjs');

const root = resolve(__dirname, '..');
const dataPath = resolve(root, '.local/mongodb');
const mongoUri = 'mongodb://127.0.0.1:27019/cochacity_demo_oct07';
const children = [];

function stopOwnedServices() {
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill('SIGTERM');
  }
}
process.on('SIGINT', stopOwnedServices);
process.on('SIGTERM', stopOwnedServices);

function delay(ms) { return new Promise(resolveDelay => setTimeout(resolveDelay, ms)); }
function isConnectionRefused(error) {
  return error?.cause?.code === 'ECONNREFUSED' || error?.code === 'ECONNREFUSED';
}

function launch(command, args, options) {
  const child = spawn(command, args, options);
  child.startError = undefined;
  child.once('error', error => { child.startError = error; });
  children.push(child);
  return child;
}

async function probeMongo() {
  const client = new MongoClient(mongoUri, {serverSelectionTimeoutMS: 800, connectTimeoutMS: 800});
  try {
    await client.connect();
    const options = await client.db('admin').command({getCmdLineOpts: 1});
    if (!isExpectedMongo(options, dataPath)) {
      return {state: 'conflict', message: 'El puerto 27019 pertenece a otra base o no permite comprobar su directorio. No se conectará ni detendrá ese servicio.'};
    }
    return {state: 'ready'};
  } catch (error) {
    if (error.name === 'MongoServerSelectionError' && /ECONNREFUSED/.test(error.message)) return {state: 'offline'};
    if (error.name === 'MongoServerSelectionError' && /EPERM/.test(error.message)) {
      return {state: 'blocked', message: 'El entorno no permite comprobar MongoDB en localhost (EPERM). No se inició otro proceso ni se tocó la base.'};
    }
    return {state: 'conflict', message: 'Hay un servicio en 27019 que no se pudo identificar como la base local de cochaYa!. No se modificó.'};
  } finally {
    await client.close().catch(() => {});
  }
}

async function probeHttp(url, recognizes) {
  let response;
  try {
    response = await fetch(url, {signal: AbortSignal.timeout(1000)});
  } catch (error) {
    if (isConnectionRefused(error)) return {state: 'offline'};
    if (error?.cause?.code === 'EPERM') return {state: 'blocked', message: `El entorno no permite comprobar ${url} (EPERM).`};
    return {state: 'conflict', message: `No se pudo comprobar el servicio en ${url}: ${error.message}`};
  }
  const body = await response.text().catch(() => '');
  if (response.ok && recognizes(body)) return {state: 'ready'};
  return {state: 'conflict', message: `El puerto de ${url} responde con otro servicio. No se detuvo ni reemplazó.`};
}

async function waitUntilReady(name, probe, child) {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    if (child?.startError) throw Error(`${name} no pudo iniciarse: ${child.startError.message}`);
    if (child && child.exitCode !== null) throw Error(`${name} terminó durante el inicio (código ${child.exitCode}).`);
    const result = await probe();
    if (result.state === 'ready') return;
    if (result.state === 'conflict' || result.state === 'blocked') throw Error(result.message);
    await delay(500);
  }
  throw Error(`${name} no respondió dentro de 60 segundos.`);
}

async function ensureMongo() {
  const existing = await probeMongo();
  if (existing.state === 'ready') return 'reutilizada';
  if (existing.state === 'conflict' || existing.state === 'blocked') throw Error(existing.message);

  mkdirSync(dataPath, {recursive: true, mode: 0o700});
  const {MongoBinary} = require('../backend/node_modules/mongodb-memory-server-core/lib/util/MongoBinary');
  const binary = await MongoBinary.getPath({version: '8.2.6'});
  const child = launch(binary, [
    '--dbpath', dataPath, '--port', '27019', '--bind_ip', '127.0.0.1',
    '--logpath', resolve(root, '.local/mongodb.log'), '--logappend',
  ], {stdio: 'ignore'});
  await waitUntilReady('MongoDB', probeMongo, child);
  return 'iniciada';
}

async function ensureHttpService({name, url, recognizes, command, args, cwd, env}) {
  const probe = () => probeHttp(url, recognizes);
  const existing = await probe();
  if (existing.state === 'ready') return 'reutilizada';
  if (existing.state === 'conflict' || existing.state === 'blocked') throw Error(existing.message);

  const child = launch(command, args, {cwd, env, stdio: 'inherit'});
  await waitUntilReady(name, probe, child);
  return 'iniciada';
}

(async () => {
  try {
    mkdirSync(resolve(root, '.local'), {recursive: true, mode: 0o700});
    const mongo = await ensureMongo();
    const secretPath = resolve(root, '.local/jwt-secret');
    if (!existsSync(secretPath)) writeFileSync(secretPath, require('node:crypto').randomBytes(32).toString('hex'), {mode: 0o600, flag: 'wx'});

    const api = await ensureHttpService({
      name: 'API', url: 'http://127.0.0.1:5004/', recognizes: isCochaYaApi,
      command: process.execPath, args: ['server.js'], cwd: resolve(root, 'backend'),
      env: {
        ...process.env, PORT: '5004', MONGODB_URI: mongoUri, TEST_MEMORY_DB: 'false', SEED_DEMO: 'true',
        PUSH_ENABLED: process.env.PUSH_ENABLED === 'true' ? 'true' : 'false',
        JWT_SECRET: readFileSync(secretPath, 'utf8'),
      },
    });
    const web = await ensureHttpService({
      name: 'Web', url: 'http://127.0.0.1:5178/', recognizes: isCochaYaWeb,
      command: process.execPath, args: ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0', '--port', '5178', '--strictPort'],
      cwd: resolve(root, 'project'), env: {...process.env, VITE_API_URL: 'http://127.0.0.1:5004/api'},
    });
    console.log(`cochaYa! local listo: web ${web}, API ${api}, MongoDB ${mongo}; http://127.0.0.1:5178`);
  } catch (error) {
    console.error(error.message);
    stopOwnedServices();
    process.exitCode = 1;
  }
})();
