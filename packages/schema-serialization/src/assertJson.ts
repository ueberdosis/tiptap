import { isPlainObject } from './isPlainObject.js'

/**
 * Throws when a value cannot be stored as JSON without changes, or is nested too deep.
 * @param value The value to check
 * @param path The location of the value, for error messages
 * @param maxDepth How many levels of objects and arrays are allowed
 */
export function assertJson(value: unknown, path: string, maxDepth: number) {
  if (value === null || ['string', 'boolean'].includes(typeof value) || Number.isFinite(value)) {
    return
  }

  const isContainer = Array.isArray(value) || isPlainObject(value)

  // JSON drops symbol keys
  if (!isContainer || Object.getOwnPropertySymbols(value).length) {
    throw new Error(`${path} is not a JSON value`)
  }

  if (maxDepth === 0) {
    throw new Error(`${path} is nested too deep`)
  }

  if (Array.isArray(value)) {
    // Array.from turns holes into undefined
    Array.from(value).forEach((item, index) => assertJson(item, `${path}[${index}]`, maxDepth - 1))
    return
  }

  Object.entries(value).forEach(([key, item]) => assertJson(item, `${path}.${key}`, maxDepth - 1))
}
