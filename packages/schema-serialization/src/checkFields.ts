import { isPlainObject } from './isPlainObject.js'

/** Throws when the value at a path is invalid. */
export type Check = (value: unknown, path: string) => void

/**
 * Throws when a value is not a plain object.
 * @param value The value to check
 * @param path The location of the value, for error messages
 */
export function assertObject(
  value: unknown,
  path: string,
): asserts value is Record<string, unknown> {
  if (!isPlainObject(value)) {
    throw new Error(`${path} must be an object`)
  }
}

/**
 * Checks every field of an object and rejects unknown fields.
 * @param value The object to check
 * @param path The location of the object, for error messages
 * @param fields The check of each allowed field
 * @param required The names of the required fields
 */
export function checkFields(
  value: unknown,
  path: string,
  fields: Record<string, Check>,
  required: string[] = [],
) {
  assertObject(value, path)

  const missing = required.find(field => !Object.hasOwn(value, field))

  if (missing) {
    throw new Error(`${path}.${missing} is required`)
  }

  for (const [field, fieldValue] of Object.entries(value)) {
    if (!Object.hasOwn(fields, field)) {
      throw new Error(`${path}.${field} is not supported`)
    }

    fields[field](fieldValue, `${path}.${field}`)
  }
}
