const assert = require('node:assert/strict');
const test = require('node:test');
const {createNearbySearchController, parseNearbyResults} = require('../nearbySearch.cjs');

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((accept, fail) => {resolve = accept; reject = fail;});
  return {promise, resolve, reject};
};

const makeSearch = () => {
  let state;
  const controller = createNearbySearchController(value => {state = value;});
  return {controller, get state() {return state;}};
};

test('acepta resultados y conserva únicamente los datos públicos necesarios', () => {
  assert.deepEqual(parseNearbyResults([]), []);
  assert.deepEqual(parseNearbyResults([{_id: 'case-1', title: 'Bache', category: 'potholes', reportedBy: {name: 'Privado'}}]), [{_id: 'case-1', title: 'Bache'}]);
  assert.deepEqual(parseNearbyResults([{_id: 'case-2', title: 'Bache cercano', status: 'pending', createdAt: '2026-11-05T12:00:00.000Z', images: ['privada'], description: 'privada'}]), [{_id: 'case-2', title: 'Bache cercano', status: 'pending', createdAt: '2026-11-05T12:00:00.000Z'}]);
  assert.deepEqual(parseNearbyResults([{_id: 'case-3', title: 'Otro', createdAt: 'fecha inválida'}]), [{_id: 'case-3', title: 'Otro'}]);
});

test('rechaza respuestas 2xx con forma o elementos incompletos', () => {
  const invalid = [undefined, null, {}, {items: []}, [null], [[]], [{title: 'Sin id'}], [{_id: '', title: 'Sin id'}], [{_id: 'case-1'}], [{_id: 'case-1', title: '   '}]];
  for (const value of invalid) assert.throws(() => parseNearbyResults(value), /no es válida/, `responde 2xx: ${JSON.stringify(value)}`);
});

test('un resultado de categoría nueva prevalece sobre una respuesta anterior lenta', async () => {
  const search = makeSearch();
  const {controller} = search;
  const old = deferred();
  const oldCriteria = {category: 'potholes', latitude: '-17.3895', longitude: '-66.1568'};
  const oldSearch = controller.search(oldCriteria, () => old.promise);
  assert.equal(search.state.loading, true);
  assert.deepEqual(search.state.items, []);

  const currentCriteria = {category: 'street_lights', latitude: '-17.3895', longitude: '-66.1568'};
  assert.equal(await controller.search(currentCriteria, async criteria => [{_id: 'current', title: criteria.category}]), true);
  old.resolve([{_id: 'old', title: 'Resultado anterior'}]);
  assert.equal(await oldSearch, false);

  assert.deepEqual(search.state.items, [{_id: 'current', title: 'street_lights'}]);
  assert.equal(search.state.searched, true);
  assert.equal(search.state.error, '');
});

test('cambiar coordenadas invalida resultados previos y descarta la búsqueda anterior', async () => {
  const search = makeSearch();
  const {controller} = search;
  const old = deferred();
  const oldCriteria = {category: 'potholes', latitude: '-17.3895', longitude: '-66.1568'};
  const oldSearch = controller.search(oldCriteria, () => old.promise);

  controller.invalidate();
  assert.deepEqual(search.state, {items: [], loading: false, searched: false, error: ''});
  const currentCriteria = {category: 'potholes', latitude: '-17.4010', longitude: '-66.1710'};
  await controller.search(currentCriteria, async criteria => [{_id: 'new-point', title: `${criteria.latitude},${criteria.longitude}`}]);
  old.resolve([{_id: 'old-point', title: 'Punto anterior'}]);
  assert.equal(await oldSearch, false);

  assert.deepEqual(search.state.items, [{_id: 'new-point', title: '-17.4010,-66.1710'}]);
  assert.equal(search.state.error, '');
});

test('un error tardío no reemplaza resultados actuales ni muestra un aviso obsoleto', async () => {
  const search = makeSearch();
  const {controller} = search;
  const old = deferred();
  const staleSearch = controller.search({category: 'potholes'}, () => old.promise);
  await controller.search({category: 'potholes', latitude: '-17.4010'}, async () => [{_id: 'current', title: 'Resultado vigente'}]);
  old.reject(new Error('Fallo de la búsqueda anterior'));
  assert.equal(await staleSearch, false);

  assert.deepEqual(search.state.items, [{_id: 'current', title: 'Resultado vigente'}]);
  assert.equal(search.state.error, '');
  assert.equal(search.state.loading, false);
});

test('un fallo vigente muestra error recuperable y el reintento borra el error anterior', async () => {
  const search = makeSearch();
  const {controller} = search;
  await assert.rejects(controller.search({category: 'potholes'}, async () => {throw new Error('API no disponible');}), /API no disponible/);
  assert.equal(search.state.error, 'API no disponible');
  assert.equal(search.state.searched, false);

  assert.equal(await controller.search({category: 'potholes'}, async () => []), true);
  assert.deepEqual(search.state, {items: [], loading: false, searched: true, error: ''});
});

test('una respuesta malformada muestra error recuperable y se puede consultar de nuevo', async () => {
  const search = makeSearch();
  const {controller} = search;
  await assert.rejects(controller.search({category: 'potholes'}, async () => ({items: []})), /no es válida/);
  assert.equal(search.state.error, 'La respuesta de reportes cercanos no es válida. Vuelve a consultar.');
  assert.equal(search.state.searched, false);

  assert.equal(await controller.search({category: 'potholes'}, async () => [{_id: 'case-1', title: 'Bache'}]), true);
  assert.deepEqual(search.state.items, [{_id: 'case-1', title: 'Bache'}]);
  assert.equal(search.state.error, '');
});
