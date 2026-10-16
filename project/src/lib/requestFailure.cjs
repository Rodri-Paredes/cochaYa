function timeoutFailureMessage(error, isMutation) {
  if (!error || typeof error !== 'object' || error.name !== 'TimeoutError') return undefined;
  return isMutation
    ? 'No llegó la confirmación a tiempo. El cambio puede haberse aplicado; actualiza la información antes de repetirlo.'
    : 'La consulta tardó demasiado. Comprueba la conexión e inténtalo de nuevo.';
}

function markOutcomeUnknown(error) {
  const failure = error instanceof Error ? error : new Error(String(error));
  failure.outcomeUnknown = true;
  return failure;
}

function isOutcomeUnknown(error) {
  return Boolean(error && typeof error === 'object' && error.outcomeUnknown === true);
}

module.exports = {timeoutFailureMessage, markOutcomeUnknown, isOutcomeUnknown};
