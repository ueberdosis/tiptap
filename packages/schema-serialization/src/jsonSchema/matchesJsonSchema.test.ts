import { expect, it } from 'vite-plus/test'

import { matchesJsonSchema } from './matchesJsonSchema.js'

const cases: { schema: any; valid: unknown[]; invalid: unknown[] }[] = [
  { schema: {}, valid: [null, 1, 'a', [], {}], invalid: [] },
  { schema: true, valid: [1], invalid: [] },
  { schema: false, valid: [], invalid: [1] },
  { schema: { type: 'integer' }, valid: [1, 1.0, -2], invalid: [1.5, '1', null] },
  { schema: { type: 'number' }, valid: [1.5], invalid: ['1'] },
  { schema: { type: 'object' }, valid: [{}], invalid: [[], null] },
  { schema: { type: 'array' }, valid: [[]], invalid: [{}] },
  { schema: { type: ['string', 'null'] }, valid: ['a', null], invalid: [1, true] },
  { schema: { enum: ['a', { b: 1, c: 2 }] }, valid: ['a', { c: 2, b: 1 }], invalid: ['b', {}] },
  { schema: { const: [1, 2] }, valid: [[1, 2]], invalid: [[2, 1]] },
  { schema: { minLength: 2, maxLength: 3 }, valid: ['ab', '😀😀', 1], invalid: ['😀', 'abcd'] },
  { schema: { minimum: 1, maximum: 3 }, valid: [1, 3, '9'], invalid: [0, 4] },
  { schema: { exclusiveMinimum: 1, exclusiveMaximum: 3 }, valid: [2], invalid: [1, 3] },
  { schema: { multipleOf: 0.1 }, valid: [0.3, 'a'], invalid: [0.35] },
  { schema: { items: { type: 'string' } }, valid: [[], ['a']], invalid: [['a', 1]] },
  {
    schema: { prefixItems: [{ type: 'string' }], items: false },
    valid: [[], ['a']],
    invalid: [[1], ['a', 'b']],
  },
  { schema: { minItems: 1, maxItems: 2 }, valid: [[1], [1, 2]], invalid: [[], [1, 2, 3]] },
  {
    schema: { uniqueItems: true },
    valid: [[1, '1']],
    invalid: [
      [
        { a: 1, b: 2 },
        { b: 2, a: 1 },
      ],
    ],
  },
  { schema: { uniqueItems: false }, valid: [[1, 1]], invalid: [] },
  {
    schema: { properties: { a: { type: 'string' } }, additionalProperties: { type: 'number' } },
    valid: [{}, { a: 'x', b: 1 }],
    invalid: [{ a: 1 }, { b: 'x' }, { toString: 'x' }],
  },
  { schema: { required: ['toString'] }, valid: [{ toString: 1 }, 1], invalid: [{}] },
  {
    schema: { minProperties: 1, maxProperties: 1 },
    valid: [{ a: 1 }],
    invalid: [{}, { a: 1, b: 1 }],
  },
  { schema: { anyOf: [{ type: 'string' }, { minimum: 5 }] }, valid: ['a', 5], invalid: [4] },
  { schema: { oneOf: [{ minimum: 1 }, { minimum: 5 }] }, valid: [2], invalid: [0, 6] },
  { schema: { allOf: [{ minimum: 1 }, { maximum: 5 }] }, valid: [2], invalid: [0, 6] },
  { schema: { not: { type: 'string' } }, valid: [1], invalid: ['a'] },
  {
    schema: { title: 'a', description: 'b', examples: [1], $comment: 'c' },
    valid: [2],
    invalid: [],
  },
]

it.each(cases)('validates $schema', ({ schema, valid, invalid }) => {
  expect(valid.filter(value => !matchesJsonSchema(value, schema))).toEqual([])
  expect(invalid.filter(value => matchesJsonSchema(value, schema))).toEqual([])
})
