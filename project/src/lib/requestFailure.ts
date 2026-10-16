export function timeoutFailureMessage(error: unknown, isMutation: boolean): string | undefined {
  if (!error || typeof error !== 'object' || (error as {name?: unknown}).name !== 'TimeoutError') return undefined;
  return isMutation
    ? 'No llegó la confirmación a tiempo. El cambio puede haberse aplicado; actualiza la información antes de repetirlo.'
    : 'La consulta tardó demasiado. Comprueba la conexión e inténtalo de nuevo.';
}

export function markOutcomeUnknown(error: unknown): Error & {outcomeUnknown: true} {
  const failure: Error & {outcomeUnknown: true} = Object.assign(
    error instanceof Error ? error : new Error(String(error)),
    {outcomeUnknown: true as const},
  );
  return failure;
}

export function isOutcomeUnknown(error: unknown): boolean {
  return Boolean(error && typeof error === 'object' && (error as {outcomeUnknown?: unknown}).outcomeUnknown === true);
}
