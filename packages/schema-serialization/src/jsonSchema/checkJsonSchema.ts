import { assertJson } from '../assertJson.js'
import { assertNoProtoKey } from '../assertNoProtoKey.js'
import { assertObject, checkFields, type Check } from '../checkFields.js'
import { oneOf, typeOf } from '../valueChecks.js'

const maxDepth = 16
const maxBytes = 16_384
const typeNames = ['array', 'boolean', 'integer', 'null', 'number', 'object', 'string']

const anyValue: Check = () => {}

function assertArray(value: unknown, path: string): asserts value is unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`${path} must be an array`)
  }
}

function checkUniqueStrings(value: unknown, path: string) {
  assertArray(value, path)
  value.forEach((item, index) => typeOf('string')(item, `${path}[${index}]`))

  if (new Set(value).size !== value.length) {
    throw new Error(`${path} must not have repeated items`)
  }
}

function checkType(value: unknown, path: string) {
  const types = Array.isArray(value) ? value : [value]

  if (!types.length) {
    throw new Error(`${path} must not be empty`)
  }

  types.forEach(type => oneOf(...typeNames)(type, path))
  checkUniqueStrings(types, path)
}

function checkLength(value: unknown, path: string) {
  if (!Number.isInteger(value) || (value as number) < 0) {
    throw new Error(`${path} must be a non-negative integer`)
  }
}

function checkMultipleOf(value: unknown, path: string) {
  if (typeof value !== 'number' || value <= 0) {
    throw new Error(`${path} must be a number greater than 0`)
  }
}

function checkSubschemas(value: unknown, path: string) {
  assertArray(value, path)

  if (!value.length) {
    throw new Error(`${path} must not be empty`)
  }

  value.forEach((item, index) => checkSubschema(item, `${path}[${index}]`))
}

function checkProperties(value: unknown, path: string) {
  assertObject(value, path)
  assertNoProtoKey(value, path)
  Object.entries(value).forEach(([name, item]) => checkSubschema(item, `${path}.${name}`))
}

const keywords: Record<string, Check> = {
  type: checkType,
  enum: assertArray,
  const: anyValue,
  minLength: checkLength,
  maxLength: checkLength,
  minimum: typeOf('number'),
  maximum: typeOf('number'),
  exclusiveMinimum: typeOf('number'),
  exclusiveMaximum: typeOf('number'),
  multipleOf: checkMultipleOf,
  items: checkSubschema,
  prefixItems: checkSubschemas,
  minItems: checkLength,
  maxItems: checkLength,
  uniqueItems: typeOf('boolean'),
  properties: checkProperties,
  required: checkUniqueStrings,
  additionalProperties: checkSubschema,
  minProperties: checkLength,
  maxProperties: checkLength,
  anyOf: checkSubschemas,
  oneOf: checkSubschemas,
  allOf: checkSubschemas,
  not: checkSubschema,
  title: typeOf('string'),
  description: typeOf('string'),
  examples: assertArray,
  $comment: typeOf('string'),
}

// Draft 2020-12 only allows `$schema` at the root
const rootKeywords: Record<string, Check> = {
  ...keywords,
  $schema: oneOf('https://json-schema.org/draft/2020-12/schema'),
}

function checkSubschema(value: unknown, path: string) {
  if (typeof value !== 'boolean') {
    checkFields(value, path, keywords)
  }
}

/**
 * Throws when an attribute JSON Schema is invalid or breaks the limits of the format.
 * @param value The JSON Schema
 * @param path The location of the JSON Schema, for error messages
 */
export function checkJsonSchema(value: unknown, path: string) {
  assertJson(value, path, maxDepth)
  assertObject(value, path)

  if (new TextEncoder().encode(JSON.stringify(value)).length > maxBytes) {
    throw new Error(`${path} is larger than ${maxBytes} bytes`)
  }

  checkFields(value, path, rootKeywords)
}
