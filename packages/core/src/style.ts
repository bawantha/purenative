/**
 * Copy plain style objects/arrays so later edits to caller-owned transforms,
 * fontVariant, shadows, etc. cannot mutate a builder. Opaque native values (such
 * as Animated.Value) intentionally retain identity; do not deep-freeze those.
 */
const snapshots = new WeakSet<object>();

export function copyStyle<T>(value: T): T {
  return snapshot(value, new WeakSet());
}

function snapshot<T>(value: T, visiting: WeakSet<object>): T {
  if (value === null || typeof value !== 'object' || snapshots.has(value)) return value;
  const prototype = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) return value;
  if (visiting.has(value)) throw new TypeError('PureNative styles must not contain circular objects.');
  visiting.add(value);
  const result = Array.isArray(value)
    ? value.map(entry => snapshot(entry, visiting))
    : Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, snapshot(entry, visiting)]));
  visiting.delete(value);
  Object.freeze(result);
  snapshots.add(result);
  return result as T;
}
