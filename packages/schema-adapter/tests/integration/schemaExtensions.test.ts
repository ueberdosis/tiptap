import { Editor, Extension, getSchema, Mark, Node } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import Paragraph from '@tiptap/extension-paragraph'
import Document from '@tiptap/extension-document'
import Text from '@tiptap/extension-text'
import { Markdown } from '@tiptap/markdown'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { composeSchemaExtensions, loadSchemaExtensions, SchemaAdapter } from '../../src/index.js'
import type { SchemaDefinition } from '../../src/index.js'

const definition: SchemaDefinition = {
  nodes: {
    doc: { content: 'paragraph+' },
    paragraph: { content: 'text*', group: 'block' },
    text: {},
  },
  marks: { bold: { inclusive: false } },
}

const localDocument = Node.create({ name: 'doc' })
const localText = Node.create({ name: 'text' })
const localParagraph = Node.create({
  name: 'paragraph',
  parseHTML: () => [{ tag: 'p' }],
  renderHTML: ({ HTMLAttributes }) => ['p', HTMLAttributes, 0],
})
const localBold = Mark.create({
  name: 'bold',
  parseHTML: () => [{ tag: 'strong' }],
  renderHTML: () => ['strong', 0],
})
const localExtensions = [localDocument, localText, localParagraph, localBold]
const editors: Editor[] = []

afterEach(() => editors.splice(0).forEach(editor => editor.destroy()))

describe('schema extensions', () => {
  it('combines server structure with local HTML and plugins', async () => {
    const pluginKey = new PluginKey('localBehavior')
    const behavior = Extension.create({
      name: 'localBehavior',
      addProseMirrorPlugins: () => [new Plugin({ key: pluginKey })],
    })
    const extensions = await loadSchemaExtensions({
      adapter: new SchemaAdapter({ source: () => definition }),
      extensions: [...localExtensions, behavior],
    })
    const editor = new Editor({ extensions, content: '<p><strong>Hello</strong></p>' })
    editors.push(editor)

    expect(editor.getHTML()).toBe('<p><strong>Hello</strong></p>')
    expect(editor.schema.marks.bold.spec.inclusive).toBe(false)
    expect(pluginKey.get(editor.state)).toBeDefined()
  })

  it('removes inherited structural fields omitted by the server', () => {
    const inherited = localParagraph.extend({ atom: true, isolating: true, marks: '' })
    const extensions = composeSchemaExtensions({
      schema: definition,
      extensions: [localDocument, localText, inherited, localBold],
    })
    const schema = getSchema(extensions)

    expect(schema.nodes.paragraph.isAtom).toBe(false)
    expect(schema.nodes.paragraph.spec.isolating).toBeUndefined()
    expect(schema.nodes.paragraph.allowsMarkType(schema.marks.bold)).toBe(true)
    expect(
      getSchema([
        localDocument.extend({ topNode: true, content: 'paragraph+' }),
        localText,
        inherited,
        localBold,
      ]).nodes.paragraph.isAtom,
    ).toBe(true)
  })

  it('uses server attribute defaults and local attribute rendering', () => {
    const paragraph = localParagraph.extend({
      addAttributes: () => ({
        id: { default: 'local', renderHTML: attrs => ({ 'data-id': attrs.id }) },
      }),
    })
    const extensions = composeSchemaExtensions({
      schema: {
        ...definition,
        nodes: {
          ...definition.nodes,
          paragraph: {
            ...definition.nodes.paragraph,
            attrs: { id: { default: 'server', validate: 'string' } },
          },
        },
      },
      extensions: [localDocument, localText, paragraph, localBold],
    })
    const editor = new Editor({ extensions, content: '<p>Hello</p>' })
    editors.push(editor)

    expect(editor.getHTML()).toBe('<p data-id="server">Hello</p>')
    expect(editor.schema.nodes.paragraph.spec.attrs?.id.default).toBe('server')
  })

  it('preserves required attributes without inheriting local defaults', () => {
    const paragraph = localParagraph.extend({ addAttributes: () => ({ id: { default: 'local' } }) })
    const extensions = composeSchemaExtensions({
      schema: {
        ...definition,
        nodes: {
          ...definition.nodes,
          doc: { content: 'paragraph*' },
          paragraph: { attrs: { id: {} } },
        },
      },
      extensions: [localDocument, localText, paragraph, localBold],
    })

    expect(getSchema(extensions).nodes.paragraph.spec.attrs?.id).not.toHaveProperty('default')
  })

  it('keeps schema order despite local extension priorities', () => {
    const second = Mark.create({ name: 'second', priority: 10000 })
    const first = Mark.create({ name: 'first', priority: 1 })
    const extensions = composeSchemaExtensions({
      schema: { nodes: definition.nodes, marks: { first: {}, second: {} } },
      extensions: [second, localDocument, localText, first, localParagraph],
    })

    expect(Object.keys(getSchema(extensions).marks)).toEqual(['first', 'second'])
  })

  it('resolves bundled extensions once', () => {
    let calls = 0
    const bundle = Extension.create({
      name: 'bundle',
      addExtensions() {
        calls += 1
        return localExtensions
      },
    })
    const extensions = composeSchemaExtensions({ schema: definition, extensions: [bundle] })

    expect(Object.keys(getSchema(extensions).nodes)).toEqual(['doc', 'paragraph', 'text'])
    expect(calls).toBe(1)
  })

  it('rejects missing local implementations', () => {
    expect(() =>
      composeSchemaExtensions({
        schema: definition,
        extensions: [localDocument, localText, localBold],
      }),
    ).toThrow(/paragraph/)
  })

  it('rejects duplicate local names', () => {
    expect(() =>
      composeSchemaExtensions({
        schema: definition,
        extensions: [...localExtensions, localParagraph],
      }),
    ).toThrow(/Duplicate/)
  })

  it('rejects local schema types absent from the server', () => {
    expect(() =>
      composeSchemaExtensions({
        schema: definition,
        extensions: [...localExtensions, Node.create({ name: 'extra' })],
      }),
    ).toThrow(/extra/)
  })

  it('rejects global attributes absent from the server', () => {
    const behavior = Extension.create({
      name: 'globalAttributes',
      addGlobalAttributes: () => [
        { types: ['paragraph'], attributes: { extra: { default: null } } },
      ],
    })

    expect(() =>
      composeSchemaExtensions({ schema: definition, extensions: [...localExtensions, behavior] }),
    ).toThrow(/paragraph/)
  })

  it('accepts attribute specs regardless of property order', () => {
    const extensions = composeSchemaExtensions({
      schema: {
        ...definition,
        nodes: {
          ...definition.nodes,
          paragraph: {
            ...definition.nodes.paragraph,
            attrs: { id: { validate: 'string', default: 'server' } },
          },
        },
      },
      extensions: localExtensions,
    })

    expect(getSchema(extensions).nodes.paragraph.spec.attrs?.id.default).toBe('server')
  })

  it('preserves separate defining flags from the server', () => {
    const paragraph = localParagraph.extend({
      extendNodeSchema: () => ({
        definingAsContext: false,
        definingForContent: true,
        tableRole: 'local',
      }),
    })
    const extensions = composeSchemaExtensions({
      schema: {
        ...definition,
        nodes: {
          ...definition.nodes,
          paragraph: { ...definition.nodes.paragraph, definingAsContext: true },
        },
      },
      extensions: [localDocument, localText, paragraph, localBold],
    })
    const spec = getSchema(extensions).nodes.paragraph.spec

    expect(spec.definingAsContext).toBe(true)
    expect(spec.definingForContent).toBeUndefined()
    expect(spec.tableRole).toBe('local')
  })

  it('preserves local Markdown hooks and their extension context', () => {
    const paragraph = Paragraph.extend({
      renderMarkdown(node, helpers) {
        return `${this.name}: ${helpers.renderChildren(node.content ?? [])}`
      },
    })
    const extensions = composeSchemaExtensions({
      schema: { nodes: definition.nodes },
      extensions: [Document, Text, paragraph, Markdown],
    })
    const editor = new Editor({ extensions, content: 'Hello', contentType: 'markdown' })
    editors.push(editor)

    expect(editor.getHTML()).toBe('<p>Hello</p>')
    expect(editor.getMarkdown()).toBe('paragraph: Hello')
  })

  it('preserves local node views', () => {
    const paragraph = localParagraph.extend({
      addNodeView: () => () => {
        const dom = document.createElement('section')
        dom.dataset.localView = ''
        return { dom, contentDOM: dom }
      },
    })
    const extensions = composeSchemaExtensions({
      schema: definition,
      extensions: [localDocument, localText, paragraph, localBold],
    })
    const editor = new Editor({ extensions, content: '<p>Hello</p>' })
    editors.push(editor)

    expect(editor.view.dom.querySelector('section[data-local-view]')?.textContent).toBe('Hello')
    expect(editor.getHTML()).toBe('<p>Hello</p>')
  })

  it('clears an inherited code mark flag when the server omits it', () => {
    const bold = localBold.extend({ code: true })
    const extensions = composeSchemaExtensions({
      schema: definition,
      extensions: [localDocument, localText, localParagraph, bold],
    })

    expect(getSchema(extensions).marks.bold.spec.code).toBeFalsy()
  })
})
