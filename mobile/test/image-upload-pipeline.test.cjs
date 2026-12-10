const assert = require('node:assert/strict');
const test = require('node:test');
const {encodeWithProfiles, removeUriUnlessSource, resolveSupportedSourceMime, resizeDimensions, validateSourceSize, withTimeout} = require('../imageUploadPipeline.cjs');

test('acepta originales superiores a 5 MB y limita los archivos muy grandes', () => {
  assert.doesNotThrow(() => validateSourceSize(6 * 1024 * 1024));
  assert.doesNotThrow(() => validateSourceSize(50 * 1024 * 1024));
  assert.throws(() => validateSourceSize(50 * 1024 * 1024 + 1), /supera 50 MB/);
});

test('redimensiona sin deformar y no aumenta fotos pequeñas', () => {
  assert.deepEqual(resizeDimensions(4000, 3000, 1600), {width: 1600, height: 1200});
  assert.deepEqual(resizeDimensions(3000, 4000, 1600), {width: 1200, height: 1600});
  assert.equal(resizeDimensions(800, 600, 1600), undefined);
});

test('acepta fotos HEIC de iPhone para conversión local y rechaza formatos no admitidos', () => {
  assert.equal(resolveSupportedSourceMime('image/heic', '.heic'), 'image/heic');
  assert.equal(resolveSupportedSourceMime('image/heif', '.heif'), 'image/heif');
  assert.equal(resolveSupportedSourceMime('application/octet-stream', '.heic'), 'image/heic');
  assert.equal(resolveSupportedSourceMime('image/jpg', '.jpg'), 'image/jpeg');
  assert.equal(resolveSupportedSourceMime('image/gif', '.gif'), null);
});

test('usa el primer perfil suficiente y elimina el temporal al terminar', async () => {
  const calls = [];
  const data = await encodeWithProfiles({
    uri: 'file://evidence.jpg', dimensions: {width: 800, height: 600}, maxBytes: 20,
    prepare: async (_uri, profile) => {calls.push(profile); return {uri: 'cache/first.jpg', base64: 'YWJj'};},
    remove: uri => calls.push(`remove:${uri}`),
  });

  assert.equal(data, 'data:image/jpeg;base64,YWJj');
  assert.equal(calls[0].maxSide, 1600);
  assert.deepEqual(calls.slice(1), ['remove:cache/first.jpg']);
});

test('reintenta con perfil liviano y borra el primer temporal antes del segundo', async () => {
  const events = [];
  const data = await encodeWithProfiles({
    uri: 'file://evidence.jpg', dimensions: {width: 4000, height: 3000}, maxBytes: 8,
    prepare: async (_uri, profile) => {
      events.push(`prepare:${profile.maxSide}`);
      if (profile.maxSide === 1600) return {uri: 'cache/first.jpg', base64: 'abcdefghijkl'};
      return {uri: 'cache/second.jpg', base64: 'YWJj'};
    },
    remove: uri => events.push(`remove:${uri}`),
  });

  assert.equal(data, 'data:image/jpeg;base64,YWJj');
  assert.deepEqual(events, ['prepare:1600', 'remove:cache/first.jpg', 'prepare:1200', 'remove:cache/second.jpg']);
});

test('si el segundo perfil falla, limpia el primer temporal y propaga el error', async () => {
  const removed = [];
  await assert.rejects(() => encodeWithProfiles({
    uri: 'file://evidence.jpg', dimensions: {width: 4000, height: 3000}, maxBytes: 8,
    prepare: async (_uri, profile) => {
      if (profile.maxSide === 1600) return {uri: 'cache/first.jpg', base64: 'abcdefghijkl'};
      throw new Error('falló el procesador nativo');
    },
    remove: uri => removed.push(uri),
  }), /falló el procesador nativo/);
  assert.deepEqual(removed, ['cache/first.jpg']);
});

test('rechaza un resultado sin Base64 y elimina su archivo temporal', async () => {
  const removed = [];
  await assert.rejects(() => encodeWithProfiles({
    uri: 'file://evidence.jpg', dimensions: {width: 800, height: 600}, maxBytes: 20,
    prepare: async () => ({uri: 'cache/no-data.jpg'}),
    remove: uri => removed.push(uri),
  }), /No se pudo preparar la foto/);
  assert.deepEqual(removed, ['cache/no-data.jpg']);
});

test('nunca elimina la URI original aunque el procesador la devuelva como resultado', async () => {
  const removed = [];
  const data = await encodeWithProfiles({
    uri: 'file://evidence.jpg', dimensions: {width: 800, height: 600}, maxBytes: 20,
    prepare: async uri => ({uri, base64: 'YWJj'}),
    remove: uri => removed.push(uri),
  });

  assert.equal(data, 'data:image/jpeg;base64,YWJj');
  assert.deepEqual(removed, []);
});

test('si la conversión vence y termina tarde, elimina solo el temporal generado', async () => {
  const removed = [];
  let finishNativeOperation;
  const nativeOperation = new Promise(resolve => {finishNativeOperation = resolve;});

  await assert.rejects(() => withTimeout(
    nativeOperation,
    5,
    'La preparación tardó demasiado',
    result => removeUriUnlessSource(result.uri, 'file://evidence.jpg', uri => removed.push(uri)),
  ), /La preparación tardó demasiado/);

  finishNativeOperation({uri: 'cache/generated.jpg'});
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(removed, ['cache/generated.jpg']);
  removeUriUnlessSource('file://evidence.jpg', 'file://evidence.jpg', uri => removed.push(uri));
  assert.deepEqual(removed, ['cache/generated.jpg']);
});

test('una conversión dentro del plazo no activa limpieza tardía', async () => {
  const removed = [];
  const result = await withTimeout(
    Promise.resolve({uri: 'cache/generated.jpg'}),
    100,
    'La preparación tardó demasiado',
    value => removed.push(value.uri),
  );

  assert.equal(result.uri, 'cache/generated.jpg');
  assert.deepEqual(removed, []);
});
