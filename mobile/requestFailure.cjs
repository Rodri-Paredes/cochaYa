function timeoutFailureMessage(error, isMutation) {
  if (!error || typeof error !== 'object' || error.name !== 'TimeoutError') return undefined;
  return isMutation
    ? 'No llegó la confirmación a tiempo. El cambio puede haberse aplicado; actualiza la información antes de repetirlo.'
    : 'La consulta tardó demasiado. Comprueba la conexión e inténtalo de nuevo.';
}

module.exports = {timeoutFailureMessage};
