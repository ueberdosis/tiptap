import { expect, it } from 'vite-plus/test'

import { checkJsonSchema } from './checkJsonSchema.js'

const check = (schema: unknown) => () => checkJsonSchema(schema, 'jsonSchema')

function nest(levels: number): object {
  return levels === 1 ? {} : { not: nest(levels - 1) }
}

it('accepts every supported keyword', () => {
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'Title',
    description: 'Description',
    $comment: 'Comment',
    examples: [1],
    type: ['array', 'object'],
    enum: [1, null],
    const: { any: 'value' },
    minLength: 0,
    maxLength: 1,
    minimum: -1,
    maximum: 1,
    exclusiveMinimum: -1,
    exclusiveMaximum: 1,
    multipleOf: 0.1,
    items: false,
    prefixItems: [true],
    minItems: 0,
    maxItems: 1,
    uniqueItems: true,
    properties: { $ref: { type: 'string' } },
    required: ['a', 'b'],
    additionalProperties: false,
    minProperties: 0,
    maxProperties: 1,
    anyOf: [{}],
    oneOf: [{}],
    allOf: [{}],
    not: {},
  }

  expect(check(schema)).not.toThrow()
})

it.each([
  '$ref',
  '$defs',
  'pattern',
  'patternProperties',
  'propertyNames',
  'format',
  'if',
  'then',
  'else',
  'contains',
  'dependentSchemas',
  'dependentRequired',
  'unevaluatedProperties',
  'unevaluatedItems',
  '$id',
  '$anchor',
  '$dynamicRef',
  '$dynamicAnchor',
  'default',
  'toString',
])('rejects the keyword %s', keyword => {
  expect(check({ [keyword]: {} })).toThrow(`jsonSchema.${keyword} is not supported`)
  expect(check({ properties: { a: { [keyword]: {} } } })).toThrow('is not supported')
})

it.each([
  true,
  [],
  { type: 'text' },
  { type: [] },
  { type: ['string', 'string'] },
  { enum: 'a' },
  { minLength: -1 },
  { maxItems: 1.5 },
  { minimum: '1' },
  { multipleOf: 0 },
  { items: [{}] },
  { prefixItems: [] },
  { uniqueItems: 1 },
  { properties: [] },
  { properties: { a: 1 } },
  { required: ['a', 'a'] },
  { required: [1] },
  { anyOf: [] },
  { oneOf: {} },
  { not: null },
  { title: 1 },
  { examples: 1 },
  { $schema: 'http://json-schema.org/draft-07/schema#' },
  { $schema: 'https://json-schema.org/draft/2020-12/schema#' },
  { items: { $schema: 'https://json-schema.org/draft/2020-12/schema' } },
  { properties: JSON.parse('{"__proto__":{}}') },
  { const: undefined },
])('rejects the invalid JSON Schema %j', schema => {
  expect(check(schema)).toThrow()
})

it('allows 16 levels of nesting', () => {
  expect(check(nest(16))).not.toThrow()
  expect(check(nest(17))).toThrow('nested too deep')
  // The root is level 1 and the enum is level 2
  expect(check({ enum: [nest(14)] })).not.toThrow()
  expect(check({ enum: [nest(15)] })).toThrow('nested too deep')
})

it('allows 16384 bytes of compact JSON in UTF-8', () => {
  const overhead = JSON.stringify({ title: '' }).length

  expect(check({ title: 'a'.repeat(16_384 - overhead) })).not.toThrow()
  expect(check({ title: 'a'.repeat(16_385 - overhead) })).toThrow('larger than 16384 bytes')
  expect(check({ title: 'é'.repeat(8_192) })).toThrow('larger than 16384 bytes')
})
