const assert = require('node:assert/strict');
const test = require('node:test');
const {EJSON} = require('bson');
const {mkdtemp, readdir, readFile, rm, stat, writeFile} = require('node:fs/promises');
const {join} = require('node:path');
const {tmpdir} = require('node:os');
const {backup, restore, validateBackup} = require('../lib/backup');

const validCollection = name => ({
  name,
  documents: [{_id: 'synthetic-id', value: 'synthetic'}],
  indexes: [{name: '_id_', key: {_id: 1}}],
});
const manifest = collections => ({version: 1, database: 'cochacity_test_source', createdAt: new Date(), collections});

test('publica respaldos EJSON privados sin sobrescribir y limpia temporales', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-atomic-backup-'));
  const file = join(directory, 'snapshot.ejson');
  const db = {
    databaseName: 'cochacity_test_source',
    listCollections: () => ({toArray: async () => [{name: 'reports'}]}),
    collection: () => ({
      find: () => ({toArray: async () => [{_id: 'synthetic', value: 1}]}),
      indexes: async () => [{name: '_id_', key: {_id: 1}}],
    }),
  };
  try {
    assert.deepEqual(await backup(db, file), {collections: 1, documents: 1});
    const original = await readFile(file, 'utf8');
    assert.equal(Number(EJSON.parse(original, {relaxed: false}).collections[0].documents[0].value), 1);
    assert.equal((await stat(file)).mode & 0o777, 0o600);
    await assert.rejects(backup(db, file), {code: 'EEXIST'});
    assert.equal(await readFile(file, 'utf8'), original);
    assert.deepEqual(await readdir(directory), ['snapshot.ejson']);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test('valida el manifiesto completo, nombres, documentos e índices antes de restaurar', () => {
  assert.equal(validateBackup(manifest([validCollection('incidents')]), 'cochacity_test_target').collections.length, 1);
  assert.throws(() => validateBackup(manifest([validCollection('incidents'), validCollection('incidents')]), 'cochacity_test_target'), /Colección inválida/);
  assert.throws(() => validateBackup(manifest([{...validCollection('incidents'), documents: [null]}]), 'cochacity_test_target'), /Documento inválido/);
  assert.throws(() => validateBackup(manifest([{...validCollection('incidents'), indexes: [{name: 'location', key: {location: '2dsphere'}}, {name: 'location', key: {category: 1}}]}]), 'cochacity_test_target'), /Índice inválido/);
  assert.throws(() => validateBackup(manifest([validCollection('incidents')]), 'cochacity_test_source'), /base diferente/);
});

test('un manifiesto inválido en una colección posterior no crea ninguna colección destino', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-backup-validation-'));
  const file = join(directory, 'invalid.ejson');
  let createdCollections = 0;
  const db = {
    databaseName: 'cochacity_test_target',
    listCollections: () => ({toArray: async () => []}),
    async createCollection() {createdCollections += 1; return {insertMany: async () => {}, createIndex: async () => {}};},
  };
  try {
    await writeFile(file, EJSON.stringify(manifest([validCollection('users'), {...validCollection('incidents'), documents: [null]}]), {relaxed: false}));
    await assert.rejects(restore(db, file), /Documento inválido/);
    assert.equal(createdCollections, 0);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test('un fallo de inserción o índice elimina solo las colecciones creadas en ese intento', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-backup-rollback-'));
  const file = join(directory, 'valid.ejson');
  const withIndex = {...validCollection('incidents'), indexes: [{name: '_id_', key: {_id: 1}}, {name: 'location_2dsphere', key: {location: '2dsphere'}}]};

  try {
    await writeFile(file, EJSON.stringify(manifest([validCollection('users'), withIndex]), {relaxed: false}));
    for (const stage of ['insert', 'index']) {
      const collections = new Map();
      const db = {
        databaseName: 'cochacity_test_target',
        listCollections: () => ({toArray: async () => [...collections.keys()].map(name => ({name}))}),
        async createCollection(name) {
          const documents = [];
          collections.set(name, documents);
          return {
            collectionName: name,
            insertMany: async values => {
              if (stage === 'insert' && name === 'incidents') throw Error('fallo sintético de inserción');
              documents.push(...values);
            },
            createIndex: async () => {
              if (stage === 'index' && name === 'incidents') throw Error('fallo sintético de índice');
            },
            drop: async () => {collections.delete(name);},
          };
        },
      };

      await assert.rejects(restore(db, file), new RegExp(`fallo sintético de ${stage === 'insert' ? 'inserción' : 'índice'}`));
      assert.deepEqual([...collections.keys()], []);
    }
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test('si MongoDB impide la limpieza, informa que el destino requiere revisión manual', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'cochaya-backup-cleanup-failure-'));
  const file = join(directory, 'valid.ejson');
  const db = {
    databaseName: 'cochacity_test_target',
    listCollections: () => ({toArray: async () => []}),
    async createCollection(name) {
      return {
        collectionName: name,
        insertMany: async () => {},
        createIndex: async () => {throw Error('fallo sintético al crear índice');},
        drop: async () => {throw Error('fallo sintético de limpieza');},
      };
    },
  };
  const withIndex = {...validCollection('incidents'), indexes: [{name: '_id_', key: {_id: 1}}, {name: 'location_2dsphere', key: {location: '2dsphere'}}]};

  try {
    await writeFile(file, EJSON.stringify(manifest([withIndex]), {relaxed: false}));
    await assert.rejects(restore(db, file), error => {
      assert.match(error.message, /incidents/);
      assert.match(error.message, /revisión manual/);
      assert.match(error.cause.message, /fallo sintético al crear índice/);
      return true;
    });
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});
