const assert = require('node:assert/strict');
const test = require('node:test');
const {reconcilePushPermission} = require('../pushPermission.cjs');

test('conserva el registro cuando el sistema mantiene el permiso', async () => {
  const calls = [];
  const registered = await reconcilePushPermission({
    permissionGranted: true,
    token: 'ExpoPushToken[device-1]',
    deactivate: async token => calls.push(`deactivate:${token}`),
    clearToken: async () => calls.push('clear'),
  });
  assert.equal(registered, true);
  assert.deepEqual(calls, []);
});

test('desactiva el registro remoto antes de eliminar el token cuando se revoca el permiso', async () => {
  const calls = [];
  const registered = await reconcilePushPermission({
    permissionGranted: false,
    token: 'ExpoPushToken[device-1]',
    deactivate: async token => calls.push(`deactivate:${token}`),
    clearToken: async () => calls.push('clear'),
  });
  assert.equal(registered, false);
  assert.deepEqual(calls, ['deactivate:ExpoPushToken[device-1]', 'clear']);
});

test('retiene el token local si la desactivación remota falla para reintentar', async () => {
  const calls = [];
  await assert.rejects(reconcilePushPermission({
    permissionGranted: false,
    token: 'ExpoPushToken[device-1]',
    deactivate: async () => {calls.push('deactivate'); throw Error('sin conexión');},
    clearToken: async () => calls.push('clear'),
  }), /sin conexión/);
  assert.deepEqual(calls, ['deactivate']);
});

test('no realiza solicitudes si el dispositivo no tiene token guardado', async () => {
  const calls = [];
  const registered = await reconcilePushPermission({
    permissionGranted: false,
    token: null,
    deactivate: async () => calls.push('deactivate'),
    clearToken: async () => calls.push('clear'),
  });
  assert.equal(registered, false);
  assert.deepEqual(calls, []);
});
