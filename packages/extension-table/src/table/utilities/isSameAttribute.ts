/**
 * Whether a new attribute value is the one stored. A stored value is compared in the form
 * `normalize` gives, so one stored with its keys in another order is the same.
 *
 * Only a removal, such as `setCellBorders(null)`, removes a stored value that normalizes to
 * `null`, for example one with nothing valid in it. Any other change that leaves nothing
 * valid, such as one with only invalid values, is ignored and keeps it.
 *
 * @param removes - Whether the change removes the whole value.
 */
export function isSameAttribute(
  value: unknown,
  stored: unknown,
  normalize: (value: unknown) => unknown,
  removes: boolean,
): boolean {
  if (removes) {
    return stored === null
  }

  return JSON.stringify(value) === JSON.stringify(normalize(stored))
}
