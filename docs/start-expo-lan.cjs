const {readFileSync} = require('node:fs');
const {networkInterfaces} = require('node:os');
const {isIP} = require('node:net');
const {resolve} = require('node:path');
const {spawn} = require('node:child_process');

function defaultRouteInterface(routeText) {
  const routes = routeText.trim().split(/\r?\n/).slice(1).map(line => line.trim().split(/\s+/));
  const defaults = routes
    .filter(parts => parts[1] === '00000000' && (Number.parseInt(parts[3], 16) & 1))
    .map(parts => ({name: parts[0], metric: Number(parts[6]) || 0}))
    .sort((a, b) => a.metric - b.metric);
  return defaults[0]?.name;
}

function chooseLanIp({routes, interfaces, override}) {
  const addresses = Object.entries(interfaces).flatMap(([name, entries]) =>
    (entries || []).filter(item => item.family === 'IPv4' && !item.internal)
      .map(item => ({name, address: item.address})));
  if (override) {
    if (isIP(override) !== 4 || !addresses.some(item => item.address === override)) {
      throw Error('COCHAYA_LAN_IP debe ser una IPv4 asignada a este equipo.');
    }
    return override;
  }
  const routeName = defaultRouteInterface(routes);
  const address = addresses.find(item => item.name === routeName)?.address;
  if (address) return address;
  const physical = addresses.filter(item => !/^(docker|br-|veth|virbr|tun|tap)/.test(item.name));
  if (physical.length === 1) return physical[0].address;
  throw Error('No se encontró una IP LAN inequívoca. Conéctate al Wi-Fi o define COCHAYA_LAN_IP con una IP de este equipo.');
}

async function main() {
  const ip = chooseLanIp({
    routes: readFileSync('/proc/net/route', 'utf8'),
    interfaces: networkInterfaces(),
    override: process.env.COCHAYA_LAN_IP?.trim(),
  });
  const web = `http://${ip}:5178/`;
  const api = `http://${ip}:5004/api`;
  const expo = `exp://${ip}:8081`;
  if (process.argv.includes('--print')) {
    console.log(JSON.stringify({ip, web, api, expo}));
    return;
  }
  for (const [name, url] of [['API', `http://${ip}:5004/`], ['web', web]]) {
    let response;
    try { response = await fetch(url, {signal: AbortSignal.timeout(2500)}); }
    catch { throw Error(`${name} no responde en ${url}. Inicia primero: node docs/start-local.cjs`); }
    if (!response.ok) throw Error(`${name} respondió ${response.status} en ${url}.`);
  }
  try {
    const response = await fetch('http://127.0.0.1:8081/status', {signal: AbortSignal.timeout(1500)});
    if (response.ok) throw Error('Metro ya está activo en 8081. Ciérralo antes de reiniciar con la IP de esta red.');
  } catch (error) {
    if (error.message?.startsWith('Metro ya está activo')) throw error;
  }
  console.log(`cochaYa! web: ${web}`);
  console.log(`cochaYa! Expo Go: ${expo}`);
  console.log(`API móvil: ${api}`);
  console.log('Al cambiar de Wi-Fi, detén Expo con Ctrl+C y repite este comando.');
  const child = spawn(process.execPath, [resolve(__dirname, '../mobile/node_modules/expo/bin/cli'), 'start', '--go', '--lan', '--port', '8081'], {
    cwd: resolve(__dirname, '../mobile'),
    env: {...process.env, EXPO_PUBLIC_API_URL: api, REACT_NATIVE_PACKAGER_HOSTNAME: ip},
    stdio: 'inherit',
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
  child.on('error', error => { console.error(`Expo no pudo iniciarse: ${error.message}`); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code || 0; });
}

if (require.main === module) main().catch(error => {console.error(error.message); process.exitCode = 1;});
module.exports = {defaultRouteInterface, chooseLanIp};
