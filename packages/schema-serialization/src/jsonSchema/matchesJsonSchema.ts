import { isPlainObject } from '../isPlainObject.js'
import { canonicalJson } from './canonicalJson.js'
import { isMultipleOf } from './isMultipleOf.js'

type JsonSchema = Record<string, any>
type Validator = (value: any, expected: any, schema: JsonSchema) => boolean

const typeValidators: Record<string, (value: unknown) => boolean> = {
  array: Array.isArray,
  boolean: value => typeof value === 'boolean',
  integer: Number.isInteger,
  null: value => value === null,
  number: value => typeof value === 'number',
  object: isPlainObject,
  string: value => typeof value === 'string',
}

const isEqual = (a: unknown, b: unknown) => canonicalJson(a) === canonicalJson(b)

/** Applies a validator to values of one type. Other values always pass. */
const only =
  (type: string, validator: Validator): Validator =>
  (value, expected, schema) =>
    !typeValidators[type](value) || validator(value, expected, schema)

const validators: Record<string, Validator> = {
  type: (value, expected) => [expected].flat().some(type => typeValidators[type](value)),
  enum: (value, expected) => expected.some((item: unknown) => isEqual(value, item)),
  const: isEqual,

  // JSON Schema counts code points
  minLength: only('string', (value, expected) => [...value].length >= expected),
  maxLength: only('string', (value, expected) => [...value].length <= expected),

  minimum: only('number', (value, expected) => value >= expected),
  maximum: only('number', (value, expected) => value <= expected),
  exclusiveMinimum: only('number', (value, expected) => value > expected),
  exclusiveMaximum: only('number', (value, expected) => value < expected),
  multipleOf: only('number', isMultipleOf),

  items: only('array', (value: unknown[], expected, { prefixItems = [] }) =>
    value.slice(prefixItems.length).every(item => matchesJsonSchema(item, expected)),
  ),
  prefixItems: only('array', (value: unknown[], expected) =>
    value
      .slice(0, expected.length)
      .every((item, index) => matchesJsonSchema(item, expected[index])),
  ),
  minItems: only('array', (value, expected) => value.length >= expected),
  maxItems: only('array', (value, expected) => value.length <= expected),
  uniqueItems: only(
    'array',
    (value, expected) => !expected || new Set(value.map(canonicalJson)).size === value.length,
  ),

  properties: only('object', (value, expected) =>
    Object.entries(value).every(
      ([name, item]) => !Object.hasOwn(expected, name) || matchesJsonSchema(item, expected[name]),
    ),
  ),
  required: only('object', (value, expected) =>
    expected.every((name: string) => Object.hasOwn(value, name)),
  ),
  additionalProperties: only('object', (value, expected, { properties = {} }) =>
    Object.entries(value).every(
      ([name, item]) => Object.hasOwn(properties, name) || matchesJsonSchema(item, expected),
    ),
  ),
  minProperties: only('object', (value, expected) => Object.keys(value).length >= expected),
  maxProperties: only('object', (value, expected) => Object.keys(value).length <= expected),

  anyOf: (value, expected) => expected.some((item: JsonSchema) => matchesJsonSchema(value, item)),
  oneOf: (value, expected) =>
    expected.filter((item: JsonSchema) => matchesJsonSchema(value, item)).length === 1,
  allOf: (value, expected) => expected.every((item: JsonSchema) => matchesJsonSchema(value, item)),
  not: (value, expected) => !matchesJsonSchema(value, expected),
}

/**
 * Checks if a JSON value matches a JSON Schema.
 * The JSON Schema must have passed `checkJsonSchema`.
 * @param value The JSON value
 * @param schema The JSON Schema
 * @returns True if the value matches
 */
export function matchesJsonSchema(value: unknown, schema: JsonSchema | boolean): boolean {
  if (typeof schema === 'boolean') {
    return schema
  }

  return Object.entries(schema).every(
    ([keyword, expected]) => validators[keyword]?.(value, expected, schema) ?? true,
  )
}
