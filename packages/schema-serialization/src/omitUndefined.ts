/**
 * Copies an object without its undefined fields.
 * @param fields The object to copy
 * @returns The copy
 */
export function omitUndefined<T extends object>(fields: T): T {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as T
}
