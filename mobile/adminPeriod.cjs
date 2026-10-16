'use strict';

const BOLIVIA_OFFSET = '-04:00';

function validatedDate(value, field) {
  if (value === '') return '';
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Escribe ${field} con el formato AAAA-MM-DD.`);
  }
  const [year, month, day] = value.split('-').map(Number);
  const calendarDate = new Date(0);
  calendarDate.setUTCHours(0, 0, 0, 0);
  calendarDate.setUTCFullYear(year, month - 1, day);
  if (calendarDate.getUTCFullYear() !== year || calendarDate.getUTCMonth() + 1 !== month || calendarDate.getUTCDate() !== day) {
    throw new Error(`La fecha ${field} no existe.`);
  }
  return value;
}

function buildAdminPeriodBounds(from, to) {
  const startDate = validatedDate(from, 'inicial');
  const endDate = validatedDate(to, 'final');
  if (startDate && endDate && startDate > endDate) {
    throw new Error('La fecha inicial debe ser anterior o igual a la fecha final.');
  }

  return {
    ...(startDate ? {from: new Date(`${startDate}T00:00:00.000${BOLIVIA_OFFSET}`).toISOString()} : {}),
    ...(endDate ? {to: new Date(`${endDate}T23:59:59.999${BOLIVIA_OFFSET}`).toISOString()} : {}),
  };
}

function formatAdminPeriodLabel(from, to) {
  const display = value => value.split('-').reverse().join('/');
  if (from && to) return `${display(from)} al ${display(to)}`;
  if (from) return `Desde ${display(from)}`;
  if (to) return `Hasta ${display(to)}`;
  return 'Todos los períodos';
}

function buildAdminQueries({page, filter, search, from, to}) {
  const periodBounds = buildAdminPeriodBounds(from, to);
  const list = new URLSearchParams({
    view: 'summary',
    page: String(page),
    limit: '20',
    ...(filter !== 'all' ? {status: filter} : {}),
    ...(search.trim() ? {search: search.trim()} : {}),
    ...periodBounds,
  }).toString();
  const metrics = new URLSearchParams(periodBounds).toString();
  return {list, metrics};
}

module.exports = {buildAdminPeriodBounds, buildAdminQueries, formatAdminPeriodLabel};
