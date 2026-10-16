'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {buildAdminPeriodBounds, buildAdminQueries, formatAdminPeriodLabel} = require('../adminPeriod.cjs');

test('convierte un período completo a límites inclusivos en la zona de Cochabamba', () => {
  assert.deepEqual(buildAdminPeriodBounds('2026-10-01', '2026-10-16'), {
    from: '2026-10-01T04:00:00.000Z',
    to: '2026-10-17T03:59:59.999Z',
  });
});

test('acepta límites abiertos y ningún filtro', () => {
  assert.deepEqual(buildAdminPeriodBounds('2026-10-01', ''), {from: '2026-10-01T04:00:00.000Z'});
  assert.deepEqual(buildAdminPeriodBounds('', '2026-10-16'), {to: '2026-10-17T03:59:59.999Z'});
  assert.deepEqual(buildAdminPeriodBounds('', ''), {});
});

test('rechaza formato, fechas imposibles y rangos invertidos', () => {
  assert.throws(() => buildAdminPeriodBounds('16/10/2026', ''), /formato AAAA-MM-DD/);
  assert.throws(() => buildAdminPeriodBounds('2026-02-30', ''), /no existe/);
  assert.throws(() => buildAdminPeriodBounds('2026-10-17', '2026-10-16'), /anterior o igual/);
});

test('resume el período aplicado con fechas legibles', () => {
  assert.equal(formatAdminPeriodLabel('2026-10-01', '2026-10-16'), '01/10/2026 al 16/10/2026');
  assert.equal(formatAdminPeriodLabel('', ''), 'Todos los períodos');
});

test('envía el mismo período a la bandeja y a los indicadores', () => {
  const queries = buildAdminQueries({
    page: 2,
    filter: 'pending',
    search: '  bache  ',
    from: '2026-10-01',
    to: '2026-10-16',
  });
  const list = new URLSearchParams(queries.list);
  const metrics = new URLSearchParams(queries.metrics);
  assert.equal(list.get('page'), '2');
  assert.equal(list.get('status'), 'pending');
  assert.equal(list.get('search'), 'bache');
  assert.equal(list.get('from'), metrics.get('from'));
  assert.equal(list.get('to'), metrics.get('to'));
});
