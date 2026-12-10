const test = require('node:test');
const assert = require('node:assert/strict');
const {defaultRouteInterface, chooseLanIp} = require('./start-expo-lan.cjs');

const routes = 'Iface Destination Gateway Flags RefCnt Use Metric Mask MTU Window IRTT\n'
  + 'docker0 00000000 010011AC 0003 0 0 500 00000000 0 0 0\n'
  + 'wlo1 00000000 0100A8C0 0003 0 0 100 00000000 0 0 0\n';
const interfaces = {
  lo: [{family: 'IPv4', address: '127.0.0.1', internal: true}],
  docker0: [{family: 'IPv4', address: '172.17.0.1', internal: false}],
  wlo1: [{family: 'IPv4', address: '192.168.0.38', internal: false}],
};

test('elige la interfaz de la ruta predeterminada con menor métrica', () => {
  assert.equal(defaultRouteInterface(routes), 'wlo1');
  assert.equal(chooseLanIp({routes, interfaces}), '192.168.0.38');
});

test('acepta solo una IPv4 local al configurar otra red', () => {
  assert.equal(chooseLanIp({routes, interfaces, override: '172.17.0.1'}), '172.17.0.1');
  assert.throws(() => chooseLanIp({routes, interfaces, override: '192.168.9.9'}), /asignada a este equipo/);
});

test('no selecciona una red de contenedor cuando hay varias opciones físicas', () => {
  const uncertain = {...interfaces, eth0: [{family: 'IPv4', address: '10.2.0.5', internal: false}]};
  assert.throws(() => chooseLanIp({routes: 'Iface Destination Gateway Flags RefCnt Use Metric Mask MTU Window IRTT\n', interfaces: uncertain}), /inequívoca/);
});
