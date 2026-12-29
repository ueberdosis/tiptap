import type { Check } from './checkFields.js'

/**
 * Creates a check for the JavaScript type of a value.
 * @param type The expected type
 * @returns A check that throws for other types
 */
export function typeOf(type: 'string' | 'boolean' | 'number'): Check {
  return (value, path) => {
    if (typeof value !== type) {
      throw new Error(`${path} must be a ${type}`)
    }
  }
}

/**
 * Creates a check for a fixed list of values.
 * @param allowed The allowed values
 * @returns A check that throws for other values
 */
export function oneOf(...allowed: unknown[]): Check {
  return (value, path) => {
    if (!allowed.includes(value)) {
      throw new Error(
        `${path} must be ${allowed.map(item => JSON.stringify(item)).join(' or ')}, got ${JSON.stringify(value)}`,
      )
    }
  }
}
