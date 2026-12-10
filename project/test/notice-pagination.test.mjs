import assert from 'node:assert/strict';
import test from 'node:test';
import {clampNoticePage} from '../src/lib/noticePagination.ts';

test('conserva la página válida cuando aún quedan avisos en ella', () => {
  assert.equal(clampNoticePage(1, 31), 1);
  assert.equal(clampNoticePage(2, 31), 2);
});

test('regresa a la última página disponible después de leer avisos', () => {
  assert.equal(clampNoticePage(3, 31), 2);
  assert.equal(clampNoticePage(2, 30), 1);
  assert.equal(clampNoticePage(4, 0), 1);
});

test('normaliza páginas, tamaños y totales inválidos sin inventar páginas', () => {
  assert.equal(clampNoticePage(0, 10), 1);
  assert.equal(clampNoticePage(Number.NaN, 10), 1);
  assert.equal(clampNoticePage(3, Number.NaN), 1);
  assert.equal(clampNoticePage(2, 0, 0), 1);
});
