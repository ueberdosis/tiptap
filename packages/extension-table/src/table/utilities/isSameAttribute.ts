/**
 * Whether a new attribute value is the one stored. A stored value is compared in the form
 * `normalize` gives, so one stored with its keys in another order is the same. Only `null`
 * is the same as a new `null`, so a stored value that normalizes to `null`, for example one
 * with nothing valid in it, can still be removed.
 */
export function isSameAttribute(
  value: unknown,
  stored: unknown,
  normalize: (value: unknown) => unknown,
): boolean {
  if (value === null) {
    return stored === null
  }

  return JSON.stringify(value) === JSON.stringify(normalize(stored))
}
