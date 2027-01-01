import { describe, expect, it } from 'vite-plus/test'

import { deserializeSchema } from './deserializeSchema.js'
import { serializeSchema } from './serializeSchema.js'

const doc = { name: 'doc', content: 'paragraph*' }
const paragraph = { name: 'paragraph', content: 'text*' }
const text = { name: 'text' }

const build = (definition: object = {}, fields: object = {}) => ({
  type: 'prosemirror',
  typeVersion: 1,
  definition: { nodes: [doc, paragraph, text], marks: [], ...definition },
  ...fields,
})

const withParagraph = (fields: object) => build({ nodes: [doc, { ...paragraph, ...fields }, text] })

const withAttribute = (attribute: object) => withParagraph({ attrs: { a: attribute } })

function nest(levels: number): object {
  return levels === 1 ? {} : { a: nest(levels - 1) }
}

const complete = build(
  {
    topNode: 'page',
    nodes: [
      { ...doc, name: 'page' },
      {
        ...paragraph,
        attrs: {
          full: {
            default: 1,
            validate: 'number',
            jsonSchema: { type: 'integer' },
            metadata: { ai: { name: 'Full' } },
          },
          optional: {},
          required: { required: true, metadata: {} },
        },
        extra: { tableRole: 'cell' },
        metadata: { ai: { name: 'Paragraph' } },
      },
      { name: '2' },
      { name: '1' },
      text,
    ],
    marks: [
      { name: 'link', inclusive: false, attrs: { href: { jsonSchema: {} } }, metadata: {} },
      { name: 'bold', extra: { a: null } },
    ],
  },
  { metadata: { name: 'Example' } },
)

describe('deserializeSchema', () => {
  it('returns the ProseMirror schema', () => {
    const { schema } = deserializeSchema(complete)

    expect(schema.topNodeType.name).toBe('page')
    expect(schema.spec.nodes.get('paragraph')).toEqual({
      content: 'text*',
      attrs: {
        full: { default: 1, validate: 'number' },
        optional: { default: undefined },
        required: {},
      },
      tableRole: 'cell',
    })
    expect(schema.spec.marks.get('bold')).toEqual({ a: null })
    expect(schema.nodes.paragraph.create({ required: 'x' }).attrs).toEqual({
      full: 1,
      optional: undefined,
      required: 'x',
    })
    expect(() => schema.nodes.paragraph.create()).toThrow()
  })

  it('keeps the order of the nodes', () => {
    const names: string[] = []
    deserializeSchema(complete).schema.spec.nodes.forEach(name => names.push(name))

    expect(names).toEqual(['page', 'paragraph', '2', '1', 'text'])
  })

  it('returns the additional data', () => {
    expect(deserializeSchema(complete).additionalData).toEqual({
      metadata: { name: 'Example' },
      nodes: {
        paragraph: {
          metadata: { ai: { name: 'Paragraph' } },
          attrs: {
            full: { jsonSchema: { type: 'integer' }, metadata: { ai: { name: 'Full' } } },
            required: { metadata: {} },
          },
        },
      },
      marks: { link: { metadata: {}, attrs: { href: { jsonSchema: {} } } } },
    })
    expect(deserializeSchema(build()).additionalData).toEqual({})
  })

  it('gives the same serialized schema again', () => {
    const { schema, additionalData } = deserializeSchema(complete)

    expect(serializeSchema(schema, additionalData)).toEqual(complete)
  })

  it('supports names that match Object.prototype members', () => {
    const attrs = { constructor: { default: 1, metadata: {} }, toString: {} }
    const input = build({
      nodes: [doc, { ...paragraph, attrs, metadata: {} }, { name: 'constructor' }, text],
      marks: [{ name: '__proto__', metadata: {} }],
    })
    const { schema, additionalData } = deserializeSchema(input)

    expect(JSON.stringify(serializeSchema(schema, additionalData))).toBe(
      JSON.stringify(
        build({
          nodes: [doc, { ...paragraph, attrs, metadata: {} }, { name: 'constructor' }, text],
          marks: [{ name: '__proto__', metadata: {} }],
        }),
      ),
    )
  })

  it('does not share objects with the input', () => {
    const input = withAttribute({ default: { b: 1 } })
    const { schema } = deserializeSchema(input)

    expect(schema.nodes.paragraph.create().attrs.a).not.toBe(
      (input.definition.nodes[1] as any).attrs.a.default,
    )
  })

  it('accepts attributes without a value to validate', () => {
    expect(() => deserializeSchema(withAttribute({ validate: 'string' }))).not.toThrow()
    expect(() =>
      deserializeSchema(withAttribute({ required: true, jsonSchema: { type: 'string' } })),
    ).not.toThrow()
  })

  it('allows 64 levels of nesting', () => {
    expect(() => deserializeSchema(build({}, { metadata: nest(63) }))).not.toThrow()
    expect(() => deserializeSchema(build({}, { metadata: nest(64) }))).toThrow('nested too deep')
  })

  it.each<[string, unknown, string]>([
    ['a value that is not an object', null, 'must be an object'],
    ['an unknown type', { ...build(), type: 'lexical' }, 'schema.type must be'],
    ['an unknown version', { ...build(), typeVersion: 2 }, 'schema.typeVersion must be 1'],
    ['a missing version', { ...build(), typeVersion: undefined }, 'not a JSON value'],
    ['a missing definition', { type: 'prosemirror', typeVersion: 1 }, 'definition is required'],
    ['missing marks', { ...build(), definition: { nodes: [] } }, 'marks is required'],
    ['an unknown schema field', build({}, { name: 'a' }), 'schema.name is not supported'],
    ['an unknown definition field', build({ a: 1 }), 'a is not supported'],
    ['an unknown node field', withParagraph({ toDOM: 1 }), 'toDOM is not supported'],
    ['an unknown attribute field', withAttribute({ a: 1 }), 'a.a is not supported'],
    ['nodes as an object', build({ nodes: {} }), 'must be an array'],
    ['a node without a name', build({ nodes: [{}] }), 'nodes.0.name is required'],
    ['a node that is null', build({ nodes: [null] }), 'must be an object'],
    ['repeated nodes', build({ nodes: [doc, text, text] }), 'more than one "text"'],
    ['repeated marks', build({ marks: [{ name: 'a' }, { name: 'a' }] }), 'more than one "a"'],
    ['a node and a mark with one name', build({ marks: [text] }), 'can not be both'],
    ['an unknown topNode', build({ topNode: 'page' }), 'missing its top node type'],
    ['a missing doc node', build({ nodes: [text] }), 'missing its top node type'],
    ['an empty topNode', build({ topNode: '' }), 'non-empty string'],
    ['metadata that is not an object', build({}, { metadata: [] }), 'must be an object'],
    [
      'infinite numbers',
      JSON.parse(JSON.stringify(build({}, { metadata: { a: 1 } })).replace('"a":1', '"a":1e400')),
      'not a JSON value',
    ],
    ['a missing text node', build({ nodes: [{ name: 'doc' }] }), "needs a 'text' type"],
    [
      'text attributes',
      build({ nodes: [doc, paragraph, { ...text, attrs: { a: {} } }] }),
      'should not have attributes',
    ],
    ['a standard field in extra', withParagraph({ extra: { marks: '' } }), 'standard field'],
    [
      'an extra value that is not JSON',
      withParagraph({ extra: { a: () => {} } }),
      'not a JSON value',
    ],
    [
      'an attribute named __proto__',
      withParagraph({ attrs: JSON.parse('{"__proto__":{}}') }),
      'not allowed as a name',
    ],
    [
      'an extra field named __proto__',
      withParagraph({ extra: JSON.parse('{"__proto__":{}}') }),
      'not allowed as a name',
    ],
    [
      'required with a default',
      withAttribute({ required: true, default: 1 }),
      'cannot be required',
    ],
    ['required: false', withAttribute({ required: false }), 'required must be true'],
    ['a function validate', withAttribute({ validate: () => {} }), 'not a JSON value'],
    [
      'a default that fails validate',
      withAttribute({ default: 1, validate: 'string' }),
      'does not pass',
    ],
    [
      'a default that fails jsonSchema',
      withAttribute({ default: 1, jsonSchema: { type: 'string' } }),
      'does not pass',
    ],
    [
      'an invalid jsonSchema',
      withAttribute({ jsonSchema: { type: 'text' } }),
      'jsonSchema.type must be',
    ],
    ['an invalid content expression', withParagraph({ content: 'text(' }), ''],
    ['an unknown node in content', withParagraph({ content: 'image' }), 'No node type'],
    [
      'mixed inline and block content',
      withParagraph({ content: '(text | paragraph)*' }),
      'Mixing inline and block',
    ],
    [
      'content that cannot be created',
      build({
        nodes: [
          { ...doc, content: 'paragraph' },
          { ...paragraph, attrs: { a: { required: true } } },
          text,
        ],
      }),
      'required position',
    ],
    ['an unknown mark', withParagraph({ marks: 'bold' }), 'Unknown mark type'],
    [
      'an unknown excluded mark',
      build({ marks: [{ name: 'a', excludes: 'b' }] }),
      'Unknown mark type',
    ],
    [
      'a block linebreakReplacement',
      withParagraph({ linebreakReplacement: true }),
      'inline leaf nodes',
    ],
  ])('rejects %s', (_name, input, message) => {
    expect(() => deserializeSchema(input)).toThrow(message)
  })
})
