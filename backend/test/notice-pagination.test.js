const assert = require('node:assert/strict');
const test = require('node:test');
const Notice = require('../models/Notification');
const router = require('../routes/notifications');

const listHandler = router.stack.find(layer => layer.route?.path === '/' && layer.route.methods.get).route.stack[0].handle;

async function callList({page, unread, total = 31, unreadTotal = 4, items = [{_id: 'notice'}]}) {
  const originalFind = Notice.find;
  const originalCountDocuments = Notice.countDocuments;
  const calls = {find: 0, counts: [], skip: undefined, limit: undefined, filter: undefined};
  Notice.countDocuments = async filter => {
    calls.counts.push(filter);
    return filter.readAt === null ? unreadTotal : total;
  };
  Notice.find = filter => {
    calls.find += 1;
    calls.filter = filter;
    const query = {
      sort(value) { calls.sort = value; return this; },
      skip(value) { calls.skip = value; return this; },
      limit(value) { calls.limit = value; return Promise.resolve(items); },
    };
    return query;
  };

  const response = {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
  const query = {};
  if (page !== undefined) query.page = page;
  if (unread !== undefined) query.unread = unread;
  try {
    await listHandler({query, user: {_id: 'citizen-1'}}, response, error => { throw error; });
    return {response, calls};
  } finally {
    Notice.find = originalFind;
    Notice.countDocuments = originalCountDocuments;
  }
}

test('usa la primera página por defecto y devuelve el tamaño contractual', async () => {
  const {response, calls} = await callList({});
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, {items: [{_id: 'notice'}], total: 31, unread: 4, page: 1, limit: 30});
  assert.equal(calls.skip, 0);
  assert.equal(calls.limit, 30);
  assert.deepEqual(calls.sort, {createdAt: -1, _id: -1});
});

test('recorta una página posterior al final al último número válido', async () => {
  const {response, calls} = await callList({page: '999'});
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.page, 2);
  assert.equal(response.body.total, 31);
  assert.equal(calls.skip, 30);
});

test('una bandeja vacía siempre responde página uno sin saltos', async () => {
  const {response, calls} = await callList({page: '8', total: 0, unreadTotal: 0, items: []});
  assert.deepEqual(response.body, {items: [], total: 0, unread: 0, page: 1, limit: 30});
  assert.equal(calls.skip, 0);
});

test('el filtro de no leídos se aplica a resultados y total sin cambiar el contador global', async () => {
  const {response, calls} = await callList({page: '1', unread: 'true', total: 31, unreadTotal: 4});
  assert.deepEqual(calls.filter, {user: 'citizen-1', readAt: null});
  assert.deepEqual(calls.counts, [{user: 'citizen-1', readAt: null}, {user: 'citizen-1', readAt: null}]);
  assert.equal(response.body.total, 4);
  assert.equal(response.body.unread, 4);
});

test('rechaza páginas mal formadas antes de consultar la base', async () => {
  for (const page of ['0', '-1', '1.5', 'Infinity', '', 'abc', '9'.repeat(309), ['2', '3']]) {
    const {response, calls} = await callList({page});
    assert.equal(response.statusCode, 400, `page=${String(page)}`);
    assert.match(response.body.message, /página inválido/i);
    assert.equal(calls.find, 0);
    assert.equal(calls.counts.length, 0);
  }
});
