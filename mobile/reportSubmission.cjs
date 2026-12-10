'use strict';
const {markOutcomeUnknown} = require('./requestFailure.cjs');

const CONFIRMATION_ERROR = 'No pudimos confirmar el registro. Conservamos el formulario; puedes consultar tus reportes antes de reintentar.';

function summarizeConfirmedReport(report) {
  const { _id, title, status, priority, category, categoryName, createdAt, assignedTeam, assignedTo, reportedBy, latitude, longitude, __v } = report;
  return { _id, title, description: '', status, priority, category, categoryName, createdAt, assignedTeam, assignedTo, reportedBy, latitude, longitude, __v };
}

async function submitConfirmedReport({payload, create, onConfirmed, refresh}) {
  const created = await create(payload);
  if (!created || typeof created._id !== 'string' || !created._id) throw markOutcomeUnknown(new Error(CONFIRMATION_ERROR));

  onConfirmed(created);
  if (typeof refresh === 'function') {
    Promise.resolve().then(() => refresh(created)).catch(() => {});
  }
  return created;
}

module.exports = {submitConfirmedReport, summarizeConfirmedReport, CONFIRMATION_ERROR};
