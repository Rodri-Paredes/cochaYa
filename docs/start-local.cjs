const {spawn} = require('node:child_process');
const {mkdirSync, readFileSync, writeFileSync, existsSync, lstatSync, chmodSync} = require('node:fs');
const {resolve} = require('node:path');
const {MongoClient} = require('../backend/node_modules/mongodb');
const {isExpectedMongo, isCochaYaApi, isCurrentCochaYaApi, isCochaYaWeb} = require('./start-local-contract.cjs');
const {computeBuildFingerprint} = require('../backend/lib/buildFingerprint.cjs');

const root = resolve(__dirname, '..');
const defaultStatePath = resolve(root, '.local');
function configuredPort(name, fallback) {
  const value = process.env[name] === undefined ? fallback : Number(process.env[name]);
  if (!Number.isInteger(value) || value < 1024 || value > 65535) throw Error(`${name} debe ser un puerto entero entre 1024 y 65535.`);
  return value;
}
const mongoPort = configuredPort('COCHAYA_MONGO_PORT', 27019);
const apiPort = configuredPort('COCHAYA_API_PORT', 5004);
const webPort = configuredPort('COCHAYA_WEB_PORT', 5178);
if (new Set([mongoPort, apiPort, webPort]).size !== 3) throw Error('MongoDB, API y web deben usar puertos diferentes.');
const statePath = resolve(process.env.COCHAYA_LOCAL_STATE_DIR || defaultStatePath);
const dataPath = resolve(statePath, 'mongodb');
const mongoUri = `mongodb://127.0.0.1:${mongoPort}/cochacity_demo_oct07`;
const apiUrl = `http://127.0.0.1:${apiPort}`;
const webUrl = `http://127.0.0.1:${webPort}`;
const expectedApiFingerprint = computeBuildFingerprint();
const children = [];

function stopOwnedServices() {
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill('SIGTERM');
  }
}

function ensurePrivateDirectory(directoryPath, {tightenExisting = false} = {}) {
  const existed = existsSync(directoryPath);
  mkdirSync(directoryPath, {recursive: true, mode: 0o700});
  const details = lstatSync(directoryPath);
  if (!details.isDirectory() || details.isSymbolicLink()) {
    throw Error(`La ruta ${directoryPath} debe ser un directorio real, no un enlace simbólico.`);
  }
  if ((details.mode & 0o777) !== 0o700) {
    if (!existed || tightenExisting) chmodSync(directoryPath, 0o700);
    else throw Error(`La carpeta ${directoryPath} ya existe y debe tener permisos privados 0700.`);
  }
}

function ensurePrivateSecret(secretPath) {
  if (!existsSync(secretPath)) {
    writeFileSync(secretPath, require('node:crypto').randomBytes(32).toString('hex'), {mode: 0o600, flag: 'wx'});
  }
  const details = lstatSync(secretPath);
  if (!details.isFile() || details.isSymbolicLink()) {
    throw Error(`La clave local ${secretPath} debe ser un archivo regular, no un enlace simbólico.`);
  }
  if ((details.mode & 0o777) !== 0o600) chmodSync(secretPath, 0o600);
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
      return {state: 'conflict', message: `El puerto ${mongoPort} pertenece a otra base o no permite comprobar su directorio. No se conectará ni detendrá ese servicio.`};
    }
    return {state: 'ready'};
  } catch (error) {
    if (error.name === 'MongoServerSelectionError' && /ECONNREFUSED/.test(error.message)) return {state: 'offline'};
    if (error.name === 'MongoServerSelectionError' && /EPERM/.test(error.message)) {
      return {state: 'blocked', message: 'El entorno no permite comprobar MongoDB en localhost (EPERM). No se inició otro proceso ni se tocó la base.'};
    }
    return {state: 'conflict', message: `Hay un servicio en ${mongoPort} que no se pudo identificar como la base local de cochaYa!. No se modificó.`};
  } finally {
    await client.close().catch(() => {});
  }
}

async function probeHttp(url, recognizes, isCurrent) {
  let response;
  try {
    response = await fetch(url, {signal: AbortSignal.timeout(1000)});
  } catch (error) {
    if (isConnectionRefused(error)) return {state: 'offline'};
    if (error?.cause?.code === 'EPERM') return {state: 'blocked', message: `El entorno no permite comprobar ${url} (EPERM).`};
    return {state: 'conflict', message: `No se pudo comprobar el servicio en ${url}: ${error.message}`};
  }
  const body = await response.text().catch(() => '');
  if (response.ok && recognizes(body)) {
    if (isCurrent && !isCurrent(body)) {
      return {state: 'stale', message: 'La API cochaYa! activa se inició con código anterior o no verificable. No se detuvo porque este lanzador no la creó. Cierra la terminal propietaria y vuelve a ejecutar docs/start-local.cjs.'};
    }
    return {state: 'ready'};
  }
  return {state: 'conflict', message: `El puerto de ${url} responde con otro servicio. No se detuvo ni reemplazó.`};
}

async function waitUntilReady(name, probe, child) {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    if (child?.startError) throw Error(`${name} no pudo iniciarse: ${child.startError.message}`);
    if (child && child.exitCode !== null) throw Error(`${name} terminó durante el inicio (código ${child.exitCode}).`);
    const result = await probe();
    if (result.state === 'ready') return;
    if (result.state === 'conflict' || result.state === 'blocked' || result.state === 'stale') throw Error(result.message);
    await delay(500);
  }
  throw Error(`${name} no respondió dentro de 60 segundos.`);
}

async function ensureMongo() {
  ensurePrivateDirectory(dataPath, {tightenExisting: statePath === defaultStatePath});
  const existing = await probeMongo();
  if (existing.state === 'ready') return 'reutilizada';
  if (existing.state === 'conflict' || existing.state === 'blocked') throw Error(existing.message);

  const {MongoBinary} = require('../backend/node_modules/mongodb-memory-server-core/lib/util/MongoBinary');
  const binary = await MongoBinary.getPath({version: '8.2.6'});
  const child = launch(binary, [
    '--dbpath', dataPath, '--port', String(mongoPort), '--bind_ip', '127.0.0.1',
    '--logpath', resolve(statePath, 'mongodb.log'), '--logappend',
  ], {stdio: 'ignore'});
  await waitUntilReady('MongoDB', probeMongo, child);
  return 'iniciada';
}

async function ensureHttpService({name, url, recognizes, isCurrent, command, args, cwd, env}) {
  const probe = () => probeHttp(url, recognizes, isCurrent);
  const existing = await probe();
  if (existing.state === 'ready') return 'reutilizada';
  if (existing.state === 'stale') throw Error(existing.message);
  if (existing.state === 'conflict' || existing.state === 'blocked') throw Error(existing.message);

  const child = launch(command, args, {cwd, env, stdio: 'inherit'});
  await waitUntilReady(name, probe, child);
  return 'iniciada';
}

(async () => {
  try {
    ensurePrivateDirectory(statePath, {tightenExisting: statePath === defaultStatePath});
    const mongo = await ensureMongo();
    const secretPath = resolve(statePath, 'jwt-secret');
    ensurePrivateSecret(secretPath);

    const api = await ensureHttpService({
      name: 'API', url: `${apiUrl}/`, recognizes: isCochaYaApi,
      isCurrent: body => isCurrentCochaYaApi(body, expectedApiFingerprint),
      command: process.execPath, args: ['server.js'], cwd: resolve(root, 'backend'),
      env: {
        ...process.env, PORT: String(apiPort), MONGODB_URI: mongoUri, TEST_MEMORY_DB: 'false', SEED_DEMO: 'true',
        PUSH_ENABLED: process.env.PUSH_ENABLED === 'true' ? 'true' : 'false',
        JWT_SECRET: readFileSync(secretPath, 'utf8'),
      },
    });
    const web = await ensureHttpService({
      name: 'Web', url: `${webUrl}/`, recognizes: isCochaYaWeb,
      command: process.execPath, args: ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0', '--port', String(webPort), '--strictPort'],
      cwd: resolve(root, 'project'), env: {...process.env, COCHAYA_API_PORT: String(apiPort), VITE_API_URL: '/api'},
    });
    console.log(`cochaYa! local listo: web ${web}, API ${api}, MongoDB ${mongo}; ${webUrl}`);
  } catch (error) {
    console.error(error.message);
    stopOwnedServices();
    process.exitCode = 1;
  }
})();
