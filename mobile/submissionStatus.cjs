'use strict';

const REPORT_STATUSES = new Set(['pending', 'in_progress', 'resolved', 'closed', 'rejected', 'duplicate']);

function isSubmissionReceipt(value) {
  return Boolean(value && typeof value === 'object'
    && typeof value._id === 'string' && value._id.trim()
    && typeof value.title === 'string' && value.title.trim()
    && typeof value.status === 'string' && REPORT_STATUSES.has(value.status)
    && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt)));
}

async function checkSubmissionStatus({operationKey, lookup, onConfirmed}) {
  if (typeof operationKey !== 'string' || operationKey.length < 8 || operationKey.length > 128) {
    throw new Error('La clave de operación no es válida. Conservamos el formulario.');
  }
  const receipt = await lookup(operationKey);
  if (!isSubmissionReceipt(receipt)) {
    throw new Error('La respuesta no permitió confirmar el reporte. Conservamos el formulario; vuelve a comprobar.');
  }
  onConfirmed(receipt);
  return receipt;
}

module.exports = {checkSubmissionStatus, isSubmissionReceipt};
