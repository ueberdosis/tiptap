/**
 * Checks if a value is an object literal and not an array or a class instance.
 * @param value The value to check
 * @returns True for plain objects
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }

  const prototype: unknown = Object.getPrototypeOf(value)

  // Objects from other realms have a different Object.prototype
  return prototype === null || Object.getPrototypeOf(prototype) === null
}
