export function timeoutFailureMessage(error: unknown, isMutation: boolean): string | undefined;
export function markOutcomeUnknown(error: unknown): Error & {outcomeUnknown: true};
export function isOutcomeUnknown(error: unknown): boolean;
