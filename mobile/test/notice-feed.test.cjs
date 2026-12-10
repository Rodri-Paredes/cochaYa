const assert = require('node:assert/strict');
const test = require('node:test');
const {clampNoticePage, parseNoticeFeed} = require('../noticeFeed.cjs');

test('mantiene páginas dentro del rango con más de una página de avisos', () => {
  assert.equal(clampNoticePage(1, 31), 1);
  assert.equal(clampNoticePage(2, 31), 2);
  assert.equal(clampNoticePage(3, 31), 2);
});

test('vuelve a la página uno cuando la lectura deja una sola página o vacía la bandeja', () => {
  assert.equal(clampNoticePage(2, 30), 1);
  assert.equal(clampNoticePage(4, 1), 1);
  assert.equal(clampNoticePage(4, 0), 1);
});

test('tolera valores de página inválidos sin fabricar una página inexistente', () => {
  assert.equal(clampNoticePage(0, 31), 1);
  assert.equal(clampNoticePage(Number.NaN, 31), 1);
  assert.equal(clampNoticePage(2, 0, 0), 1);
});

test('acepta bandejas y avisos con el contrato esperado por la API', () => {
  const item = {_id: 'notice-1', title: 'Actualización', body: 'Tu caso cambió de estado.', incident: 'incident-1', status: 'pending', createdAt: '2026-10-16T10:00:00.000Z', readAt: null};
  const feed = {items: [item], total: 1, unread: 1, page: 1, limit: 30};
  assert.deepEqual(parseNoticeFeed(feed), feed);
  assert.deepEqual(parseNoticeFeed({items: [], total: 0, unread: 0, page: 1, limit: 30}), {items: [], total: 0, unread: 0, page: 1, limit: 30});
});

test('rechaza respuestas vacías, campos de conteo inválidos y elementos incompletos', () => {
  const item = {_id: 'notice-1', title: 'Actualización', body: 'Tu caso cambió de estado.', incident: 'incident-1', status: 'pending', createdAt: '2026-10-16T10:00:00.000Z', readAt: null};
  const valid = {items: [item], total: 1, unread: 1, page: 1, limit: 30};
  const invalidFeeds = [undefined, null, [], {}, {items: [], total: '1', unread: 1, page: 1, limit: 30}, {items: [], total: -1, unread: 0, page: 1, limit: 30}, {items: [], total: 0, unread: 0}, {...valid, unread: 2}, {...valid, page: 0}, {...valid, page: 2}, {...valid, limit: 20}, {items: [{}], total: 1, unread: 1, page: 1, limit: 30}, {items: [{...item, status: 'unknown'}], total: 1, unread: 1, page: 1, limit: 30}, {items: [{...item, title: ''}], total: 1, unread: 1, page: 1, limit: 30}, {items: [{...item, body: '   '}], total: 1, unread: 1, page: 1, limit: 30}, {items: [{...item, readAt: undefined}], total: 1, unread: 1, page: 1, limit: 30}, {items: [{...item, createdAt: 'fecha inválida'}], total: 1, unread: 1, page: 1, limit: 30}, {items: Array(31).fill(item), total: 31, unread: 31, page: 1, limit: 30}, {items: Array(30).fill(item), total: 31, unread: 31, page: 2, limit: 30}];
  for (const [index, feed] of invalidFeeds.entries()) assert.throws(() => parseNoticeFeed(feed), /bandeja anterior/, `invalid feed ${index}`);
});
