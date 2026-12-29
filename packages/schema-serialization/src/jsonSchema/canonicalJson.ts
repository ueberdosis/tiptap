import { isPlainObject } from '../isPlainObject.js'

/**
 * Converts a JSON value to a string that is the same for equal values.
 * @param value The JSON value
 * @returns The compact JSON with sorted object keys
 */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join()}]`
  }

  if (isPlainObject(value)) {
    const fields = Object.keys(value)
      .sort()
      .map(key => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)

    return `{${fields.join()}}`
  }

  return JSON.stringify(value)
}
