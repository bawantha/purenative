/**
 * Copy plain style objects/arrays so later edits to caller-owned transforms,
 * fontVariant, shadows, etc. cannot mutate a builder. Opaque native values (such
 * as Animated.Value) intentionally retain identity; do not deep-freeze those.
 */
export function copyStyle<T>(value: T): T {
  if (Array.isArray(value)) return Object.freeze(value.map(copyStyle)) as T;
  if (value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.freeze(Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, copyStyle(entry)]),
    )) as T;
  }
  return value;
}
