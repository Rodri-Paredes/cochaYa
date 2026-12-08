export function isAuthKeyboardOpen({
  baselineHeight,
  visibleHeight,
  hasFocusedField,
  threshold = 120,
}: {
  baselineHeight: number;
  visibleHeight: number;
  hasFocusedField: boolean;
  threshold?: number;
}) {
  return hasFocusedField && baselineHeight - visibleHeight >= threshold;
}
