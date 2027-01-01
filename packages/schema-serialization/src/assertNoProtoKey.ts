/**
 * Throws when an object has a `__proto__` key, which many libraries skip or misread.
 * @param value The object to check
 * @param path The location of the object, for error messages
 */
export function assertNoProtoKey(value: object, path: string) {
  if (Object.hasOwn(value, '__proto__')) {
    throw new Error(`${path}.__proto__ is not allowed as a name`)
  }
}
