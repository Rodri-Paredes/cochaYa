import assert from 'node:assert/strict';
import test from 'node:test';
import {parseNoticeFeed} from '../src/lib/noticeFeed.ts';

const item = {_id: 'notice-1', incident: 'incident-1', title: 'Actualización', body: 'Tu caso cambió de estado.', status: 'pending', createdAt: '2026-10-16T10:00:00.000Z', readAt: null};

test('acepta bandeja llena y vacía con paginación contractual', () => {
  const feed = {items: [item], total: 1, unread: 1, page: 1, limit: 30};
  assert.deepEqual(parseNoticeFeed(feed), feed);
  assert.deepEqual(parseNoticeFeed({items: [], total: 0, unread: 0, page: 1, limit: 30}), {items: [], total: 0, unread: 0, page: 1, limit: 30});
});

test('rechaza respuestas 2xx incompletas o con metadatos de página incoherentes', () => {
  const valid = {items: [item], total: 1, unread: 1, page: 1, limit: 30};
  const invalidFeeds = [
    undefined, null, [], {},
    {...valid, items: undefined}, {...valid, total: '1'}, {...valid, unread: -1},
    {...valid, unread: 2}, {...valid, page: 0}, {...valid, page: 2}, {...valid, limit: 20},
    {...valid, items: Array(30).fill(item), total: 31, page: 2},
    {...valid, items: [{...item, status: 'unknown'}]},
    {...valid, items: [{...item, status: undefined}]},
    {...valid, items: [{...item, title: ''}]},
    {...valid, items: [{...item, body: '   '}]},
    {...valid, items: [{...item, readAt: undefined}]},
    {...valid, items: [{...item, createdAt: 'fecha inválida'}]},
    {...valid, items: Array(31).fill(item), total: 31},
  ];
  for (const feed of invalidFeeds) assert.throws(() => parseNoticeFeed(feed), /bandeja anterior/);
});
