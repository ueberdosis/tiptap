import { describe, expect, it } from 'vite-plus/test'

import { SchemaAdapter } from './SchemaAdapter.js'

const schema = {
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'inline*' },
    text: { group: 'inline' },
  },
}

describe('SchemaAdapter', () => {
  it('maps a foreign source into a structural schema', async () => {
    const adapter = new SchemaAdapter({
      source: async () => ({ allowedContent: 'paragraph+' }),
      map: input => ({
        nodes: { ...schema.nodes, doc: { content: input.allowedContent } },
      }),
    })

    expect((await adapter.load()).nodes.doc.content).toBe('paragraph+')
  })

  it('loads the common format without a mapper', async () => {
    const adapter = new SchemaAdapter({ source: () => schema })

    expect(await adapter.load()).toEqual(schema)
  })

  it('awaits an asynchronous mapper', async () => {
    const adapter = new SchemaAdapter({ source: () => 'schema', map: async () => schema })

    expect((await adapter.load()).nodes.paragraph.content).toBe('inline*')
  })

  it('keeps source failures visible', async () => {
    const failure = new Error('Source unavailable')
    const adapter = new SchemaAdapter({ source: () => Promise.reject(failure) })

    await expect(adapter.load()).rejects.toBe(failure)
  })

  it('keeps mapper failures visible', async () => {
    const failure = new Error('Unsupported source format')
    const adapter = new SchemaAdapter({
      source: () => null,
      map: () => {
        throw failure
      },
    })

    await expect(adapter.load()).rejects.toBe(failure)
  })

  it.each([
    null,
    {},
    { nodes: {} },
    { ...schema, topNode: 'missing' },
    { nodes: { ...schema.nodes, doc: { content: 'unknown+' } } },
    { nodes: { ...schema.nodes, paragraph: { atom: 'true' } } },
    { nodes: { ...schema.nodes, paragraph: { whitespace: 'invalid' } } },
    { nodes: { ...schema.nodes, paragraph: { parseDOM: [] } } },
    { nodes: { ...schema.nodes, paragraph: { toDOM: () => ['p', 0] } } },
    { nodes: { ...schema.nodes, paragraph: { attrs: { id: { validate: () => {} } } } } },
    { nodes: { ...schema.nodes, paragraph: { attrs: { id: { default: Infinity } } } } },
    { ...schema, marks: { bold: { inclusive: 'false' } } },
    { ...schema, plugins: [] },
  ])('rejects invalid or browser-specific schema data %#', async input => {
    const adapter = new SchemaAdapter({ source: () => input })

    await expect(adapter.load()).rejects.toThrow()
  })

  it('preserves structural fields, attributes and a custom top node', async () => {
    const input = {
      topNode: 'newsletter',
      nodes: {
        newsletter: { content: 'paragraph*' },
        paragraph: {
          content: 'text*',
          group: 'block',
          marks: '',
          atom: false,
          selectable: false,
          draggable: false,
          code: false,
          whitespace: 'normal',
          defining: false,
          definingAsContext: true,
          definingForContent: false,
          isolating: true,
          attrs: { id: { validate: 'string' }, level: { default: 0, validate: 'number' } },
        },
        text: {},
      },
      marks: {
        bold: { group: 'formatting', inclusive: false, excludes: '', spanning: false, code: false },
      },
    }

    expect(await new SchemaAdapter({ source: () => input }).load()).toEqual(input)
  })

  it('rejects cyclic attribute defaults', async () => {
    const cyclic: Record<string, unknown> = {}
    cyclic.self = cyclic
    const adapter = new SchemaAdapter({
      source: () => ({
        nodes: { ...schema.nodes, paragraph: { attrs: { data: { default: cyclic } } } },
      }),
    })

    await expect(adapter.load()).rejects.toThrow()
  })
})
