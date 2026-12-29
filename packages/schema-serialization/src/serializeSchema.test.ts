import { type AttributeSpec, type NodeSpec, Schema } from '@tiptap/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import { serializeSchema } from './serializeSchema.js'

const createSchema = (paragraph: NodeSpec = {}, marks = {}) =>
  new Schema({
    nodes: { doc: { content: 'block*' }, paragraph: { group: 'block', ...paragraph }, text: {} },
    marks,
  })

const serializeParagraph = (paragraph: NodeSpec) =>
  serializeSchema(createSchema(paragraph)).definition.nodes[1]

const serializeAttribute = (attribute: AttributeSpec, jsonSchema?: Record<string, unknown>) =>
  serializeSchema(createSchema({ attrs: { a: attribute } }), {
    nodes: { paragraph: { attrs: { a: { jsonSchema } } } },
  }).definition.nodes[1].attrs?.a

describe('serializeSchema', () => {
  it('writes only the fields that are set, in schema order', () => {
    const schema = new Schema({
      topNode: 'page',
      nodes: {
        text: { group: 'inline' },
        page: { content: 'block+' },
        paragraph: { content: 'inline*', group: 'block', defining: false, marks: '' },
      },
      marks: { link: { inclusive: false, excludes: '_' }, bold: {} },
    })

    expect(serializeSchema(schema)).toEqual({
      type: 'prosemirror',
      typeVersion: 1,
      definition: {
        topNode: 'page',
        nodes: [
          { name: 'text', group: 'inline' },
          { name: 'page', content: 'block+' },
          { name: 'paragraph', content: 'inline*', marks: '', group: 'block', defining: false },
        ],
        marks: [{ name: 'link', inclusive: false, excludes: '_' }, { name: 'bold' }],
      },
    })
  })

  it('keeps the order of names that look like numbers', () => {
    const { spec } = createSchema()
    const nodes = spec.nodes.addToEnd('2', {}).addToEnd('1', {})

    expect(serializeSchema(new Schema({ nodes })).definition.nodes.map(node => node.name)).toEqual([
      'doc',
      'paragraph',
      'text',
      '2',
      '1',
    ])
  })

  it('removes parsing and rendering functions', () => {
    const paragraph = {
      toDOM: () => ['p', 0] as const,
      parseDOM: [{ tag: 'p' }],
      toDebugString: () => '',
      leafText: () => '',
      toText: () => '',
    }
    const bold = { toDOM: () => ['b', 0] as const, parseDOM: [{ tag: 'b' }] }
    const { definition } = serializeSchema(createSchema(paragraph, { bold }))

    expect(definition.nodes[1]).toEqual({ name: 'paragraph', group: 'block' })
    expect(definition.marks).toEqual([{ name: 'bold' }])
  })

  it('moves unknown fields to extra', () => {
    expect(serializeParagraph({ tableRole: 'cell', gap: null, unset: undefined })).toEqual({
      name: 'paragraph',
      group: 'block',
      extra: { tableRole: 'cell', gap: null },
    })
  })

  it.each(['name', 'extra', 'metadata'])('rejects an extra field named %s', field => {
    expect(() => serializeParagraph({ [field]: {} })).toThrow(
      `nodes.paragraph.extra.${field} has the name of a standard field`,
    )
  })

  it('rejects standard fields with an invalid type', () => {
    expect(() => serializeParagraph({ inline: 'yes' as never })).toThrow('must be a boolean')
    expect(() => serializeParagraph({ whitespace: 'tabs' as never })).toThrow('"pre" or "normal"')
  })

  it('rejects an empty topNode', () => {
    const { nodes } = createSchema().spec

    expect(() => serializeSchema(new Schema({ topNode: '', nodes }))).toThrow('non-empty string')
  })

  it('omits empty attributes', () => {
    expect(serializeParagraph({ attrs: {} })).not.toHaveProperty('attrs')
  })

  it('does not share objects with the schema', () => {
    const value = { list: [1] }
    const attribute = serializeAttribute({ default: value })

    expect(attribute?.default).toEqual(value)
    expect(attribute?.default).not.toBe(value)
  })

  describe('attributes', () => {
    it('distinguishes default, undefined and required attributes', () => {
      expect(serializeAttribute({ default: null })).toEqual({ default: null })
      expect(serializeAttribute({ default: undefined })).toEqual({})
      expect(serializeAttribute({})).toEqual({ required: true })
    })

    it.each([
      () => {},
      Number.NaN,
      Number.POSITIVE_INFINITY,
      BigInt(1),
      Symbol('a'),
      new Date(),
      new Map(),
      new (class Example {})(),
      { a: undefined },
      { [Symbol('a')]: 1 },
      [undefined],
      // An array with a hole
      Object.assign([], { length: 1 }),
    ])('rejects a default that is not JSON (case %#)', value => {
      expect(() => serializeAttribute({ default: value })).toThrow(
        /nodes\.paragraph\.attrs\.a\.default.* is not a JSON value/,
      )
    })

    it('rejects circular defaults', () => {
      const value: unknown[] = []
      value.push(value)

      expect(() => serializeAttribute({ default: value })).toThrow('nested too deep')
    })

    it('rejects a validate function without a jsonSchema', () => {
      expect(() => serializeAttribute({ validate: () => {} })).toThrow(
        'nodes.paragraph.attrs.a.validate is a function',
      )
    })

    it('drops a validate function when there is a jsonSchema', () => {
      const jsonSchema = { type: 'number' }

      expect(serializeAttribute({ default: 1, validate: () => {} }, jsonSchema)).toEqual({
        default: 1,
        jsonSchema,
      })
    })

    it('keeps a validate string next to a jsonSchema and only uses the jsonSchema', () => {
      const jsonSchema = { type: 'number' }

      expect(serializeAttribute({ default: 1, validate: 'string' }, jsonSchema)).toEqual({
        default: 1,
        validate: 'string',
        jsonSchema,
      })
      expect(() => serializeAttribute({ default: 'a', validate: 'string' }, jsonSchema)).toThrow(
        'nodes.paragraph.attrs.a.default does not pass the validation',
      )
    })

    it.each([
      [null, 'string|null', true],
      [[], 'object', true],
      ['a', 'string | null', false],
      [1, 'Number', false],
      [[], 'array', false],
      [undefined, 'string', true],
    ])('checks the default %j with validate "%s"', (value, validate, valid) => {
      const serialize = () => serializeAttribute({ default: value, validate })

      return valid ? expect(serialize).not.toThrow() : expect(serialize).toThrow('validation')
    })

    it('rejects an invalid jsonSchema', () => {
      expect(() => serializeAttribute({}, { $ref: '#' })).toThrow('$ref is not supported')
    })
  })

  describe('additional data', () => {
    it('adds the metadata of the schema, nodes, marks and attributes', () => {
      const schema = createSchema({ attrs: { a: {} } }, { link: { attrs: { href: {} } } })
      const typeData = (name: string) => ({
        metadata: { name },
        attrs: { [name === 'link' ? 'href' : 'a']: { metadata: {} } },
      })
      const serialized = serializeSchema(schema, {
        metadata: { name: 'schema' },
        nodes: { paragraph: typeData('paragraph') },
        marks: { link: typeData('link') },
      })

      expect(serialized.metadata).toEqual({ name: 'schema' })
      expect(serialized.definition.nodes[1]).toEqual({
        name: 'paragraph',
        group: 'block',
        attrs: { a: { required: true, metadata: {} } },
        metadata: { name: 'paragraph' },
      })
      expect(serialized.definition.marks[0]).toEqual({
        name: 'link',
        attrs: { href: { required: true, metadata: {} } },
        metadata: { name: 'link' },
      })
    })

    it('rejects names that are not in the schema', () => {
      const schema = createSchema()

      expect(() => serializeSchema(schema, { nodes: { a: {} } })).toThrow('nodes.a is not in')
      expect(() => serializeSchema(schema, { marks: { a: {} } })).toThrow('marks.a is not in')
      expect(() => serializeSchema(schema, { nodes: { paragraph: { attrs: { a: {} } } } })).toThrow(
        'nodes.paragraph.attrs.a is not in',
      )
    })
  })
})
