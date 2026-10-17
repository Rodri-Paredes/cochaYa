'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {createSessionLifecycle} = require('../sessionLifecycle.cjs');

const original = {_id: 'citizen-1', name: 'Ciudadana', token: 'access-old', refreshToken: 'refresh-old'};
const replacement = {_id: 'citizen-2', name: 'Otra persona', token: 'access-new', refreshToken: 'refresh-new'};

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return {promise, resolve};
}

function store(initial = null, overrides = {}) {
  let value = initial && {...initial};
  return {
    lifecycle: createSessionLifecycle({
      read: async () => value && {...value},
      write: async next => { value = {...next}; },
      remove: async () => { value = null; },
      ...overrides,
    }),
    get value() { return value && {...value}; },
  };
}

function rawStore(initialRaw) {
  let raw = initialRaw;
  let value = null;
  const lifecycle = createSessionLifecycle({
    read: async () => value && {...value},
    readRaw: async () => raw,
    write: async next => { value = {...next}; raw = JSON.stringify(next); },
    remove: async () => { value = null; raw = null; },
  });
  return {lifecycle, get raw() { return raw; }, get value() { return value && {...value}; }};
}

test('una renovación que llega después del cierre no restaura la sesión', async () => {
  const memory = store(original);
  const expectedGeneration = memory.lifecycle.generation;
  const response = deferred();
  const refresh = response.promise.then(token => memory.lifecycle.saveRefreshedToken({
    expectedGeneration, userId: original._id, refreshToken: original.refreshToken, token,
  }));

  const logoutGeneration = memory.lifecycle.invalidate();
  assert.equal(await memory.lifecycle.clearAtGeneration({
    expectedGeneration: logoutGeneration, userId: original._id, refreshToken: original.refreshToken,
  }), true);
  response.resolve('access-late');

  assert.equal(await refresh, null);
  assert.equal(memory.value, null);
});

test('una renovación anterior no sobrescribe una sesión iniciada después', async () => {
  const memory = store(original);
  const expectedGeneration = memory.lifecycle.generation;
  const response = deferred();
  const refresh = response.promise.then(token => memory.lifecycle.saveRefreshedToken({
    expectedGeneration, userId: original._id, refreshToken: original.refreshToken, token,
  }));

  assert.equal(await memory.lifecycle.save(replacement), true);
  response.resolve('access-late');

  assert.equal(await refresh, null);
  assert.deepEqual(memory.value, replacement);
});

test('un cambio de perfil conserva el token que se renovó al terminar', async () => {
  const memory = store(original);
  const expectedGeneration = memory.lifecycle.generation;
  const refreshed = await memory.lifecycle.saveRefreshedToken({
    expectedGeneration, userId: original._id, refreshToken: original.refreshToken, token: 'access-new',
  });
  const updated = await memory.lifecycle.mergeProfile({userId: original._id, profile: {name: 'Nombre actualizado'}});

  assert.equal(refreshed.token, 'access-new');
  assert.deepEqual(updated, {...original, token: 'access-new', name: 'Nombre actualizado'});
});

test('el cierre espera una escritura ya iniciada y elimina su resultado', async () => {
  const enteredWrite = deferred();
  const releaseWrite = deferred();
  let value = {...original};
  const lifecycle = createSessionLifecycle({
    read: async () => value && {...value},
    write: async next => {
      enteredWrite.resolve();
      await releaseWrite.promise;
      value = {...next};
    },
    remove: async () => { value = null; },
  });
  const expectedGeneration = lifecycle.generation;
  const refresh = lifecycle.saveRefreshedToken({
    expectedGeneration, userId: original._id, refreshToken: original.refreshToken, token: 'access-late',
  });
  await enteredWrite.promise;
  const logoutGeneration = lifecycle.invalidate();
  const clear = lifecycle.clearAtGeneration({
    expectedGeneration: logoutGeneration, userId: original._id, refreshToken: original.refreshToken,
  });
  releaseWrite.resolve();

  assert.equal(await refresh, null);
  assert.equal(await clear, true);
  assert.equal(value, null);
});

test('una limpieza tardía no borra la sesión de otra cuenta', async () => {
  const memory = store(replacement);
  assert.equal(await memory.lifecycle.clearCurrent({userId: original._id, refreshToken: original.refreshToken}), false);
  assert.deepEqual(memory.value, replacement);
});

test('el cierre considera correcta una sesión que otra operación ya eliminó', async () => {
  const memory = store(null);
  const expectedGeneration = memory.lifecycle.generation;

  assert.equal(await memory.lifecycle.clearAtGeneration({
    expectedGeneration, userId: original._id, refreshToken: original.refreshToken,
  }), true);
  assert.equal(memory.value, null);
});

test('la limpieza tardía de datos dañados no borra un nuevo inicio de sesión', async () => {
  const memory = rawStore('{bad json');
  const cleanup = memory.lifecycle.clearRawIfCurrent('{bad json');

  assert.equal(await memory.lifecycle.save(replacement), true);
  assert.equal(await cleanup, false);
  assert.equal(memory.raw, JSON.stringify(replacement));
  assert.deepEqual(memory.value, replacement);
});

test('la sesión dañada se elimina si sigue siendo el contenido almacenado', async () => {
  const memory = rawStore('{bad json');

  assert.equal(await memory.lifecycle.clearRawIfCurrent('{bad json'), true);
  assert.equal(memory.raw, null);
});

test('el cierre bloquea nuevas renovaciones hasta que se guarda un nuevo ingreso', async () => {
  const memory = store(original);
  const logoutGeneration = memory.lifecycle.beginLogout();
  assert.equal(memory.lifecycle.canRefresh, false);
  assert.equal(await memory.lifecycle.clearAtGeneration({
    expectedGeneration: logoutGeneration, userId: original._id, refreshToken: original.refreshToken,
  }), true);
  assert.equal(await memory.lifecycle.save(replacement), true);
  assert.equal(memory.lifecycle.canRefresh, true);
  assert.deepEqual(memory.value, replacement);
});
