import test from 'node:test';
import assert from 'node:assert/strict';
import {filterPublicIncidents, parsePublicIncidents} from '../src/lib/publicExplorer.ts';

const payload = {items: [
  {id: '1', title: 'Luminaria apagada', category: 'street_lights', categoryName: 'street_lights', status: 'pending', latitude: -17.39, longitude: -66.16, email: 'privado@example.test'},
  {id: '2', title: 'Bache en avenida', category: 'ROAD', categoryName: 'Baches y calzadas', status: 'in_progress', latitude: -17.4, longitude: -66.15},
  {id: '3', title: 'Fuera de cobertura', category: 'WATER', categoryName: 'Agua', status: 'pending', latitude: -17.2, longitude: -66.15},
]};

test('acepta solo reportes públicos completos dentro del área y conserva campos permitidos', () => {
  const items = parsePublicIncidents(payload);
  assert.equal(items.length, 2);
  assert.deepEqual(Object.keys(items[0]), ['id', 'title', 'category', 'categoryName', 'status', 'latitude', 'longitude']);
  assert.equal('email' in items[0], false);
});

test('busca sin distinguir acentos y combina categoría y estado', () => {
  const items = parsePublicIncidents(payload);
  assert.deepEqual(filterPublicIncidents(items, {query: 'alumbrado publico'}).map((item) => item.id), ['1']);
  assert.deepEqual(filterPublicIncidents(items, {category: 'Baches y calzadas', status: 'in_progress'}).map((item) => item.id), ['2']);
  assert.equal(filterPublicIncidents(items, {category: 'Agua'}).length, 0);
});

test('rechaza una respuesta con formato inválido', () => {
  assert.throws(() => parsePublicIncidents({items: null}), /formato esperado/);
});
