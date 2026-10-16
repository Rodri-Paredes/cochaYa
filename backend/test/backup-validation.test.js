const assert = require('node:assert/strict');
const test = require('node:test');
const {EJSON} = require('bson');
const {mkdtemp, rm, writeFile} = require('node:fs/promises');
const {join} = require('node:path');
const {tmpdir} = require('node:os');
const {restore, validateBackup} = require('../lib/backup');

const validCollection = name => ({
  name,
  documents: [{_id: 'synthetic-id', value: 'synthetic'}],
  indexes: [{name: '_id_', key: {_id: 1}}],
});
const manifest = collections => ({version: 1, database: 'cochacity_test_source', createdAt: new Date(), collections});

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
