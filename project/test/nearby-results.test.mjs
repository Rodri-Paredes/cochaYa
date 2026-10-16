import assert from 'node:assert/strict';
import test from 'node:test';
import {parseNearbyResults} from '../src/lib/nearbyResults.ts';

test('acepta el arreglo del API, incluye resultado vacío y conserva solo los campos usados', () => {
  assert.deepEqual(parseNearbyResults([]), []);
  assert.deepEqual(
    parseNearbyResults([{_id: 'case-1', title: 'Bache', category: 'potholes', reportedBy: {name: 'Privado'}}]),
    [{_id: 'case-1', title: 'Bache'}],
  );
});

test('rechaza respuestas 2xx que no cumplen el contrato de coincidencias', () => {
  const invalid = [undefined, null, {}, {items: []}, [null], [[]], [{title: 'Sin id'}], [{_id: '', title: 'Sin id'}], [{_id: 'case-1'}], [{_id: 'case-1', title: '   '}]];
  for (const value of invalid) assert.throws(() => parseNearbyResults(value), /no es válida/);
});
