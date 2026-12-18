import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { DocumentExtension } from '../extensions/document.js'
import { ParagraphExtension } from '../extensions/paragraph.js'
import { TextExtension } from '../extensions/text.js'
import { Node } from '../Node.js'
import { getSchema } from './getSchema.js'
import { resolveExtensions } from './resolveExtensions.js'

const editors: Editor[] = []

function createEditor(options?: ConstructorParameters<typeof Editor>[0]) {
  const editor = new Editor(options)
  editors.push(editor)
  return editor
}

afterEach(() => {
  editors.splice(0).forEach(editor => editor.destroy())
  vi.restoreAllMocks()
})

describe('resolveExtensions base node fallbacks', () => {
  it('injects Document, Paragraph, and Text by default without duplicate warnings', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const resolved = resolveExtensions([])
    const names = resolved.map(extension => extension.name)

    expect(names).toContain('doc')
    expect(names).toContain('paragraph')
    expect(names).toContain('text')
    expect(warn).not.toHaveBeenCalled()
  })

  it('replaces Document when a custom topNode is provided', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const CustomDoc = DocumentExtension.extend({ name: 'root', content: 'paragraph+' })
    const resolved = resolveExtensions([CustomDoc])
    const names = resolved.map(extension => extension.name)

    expect(names).toContain('root')
    expect(names).not.toContain('doc')
    expect(warn).not.toHaveBeenCalled()
  })

  it('replaces Document, Paragraph, and Text when user extensions override them', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const CustomDoc = DocumentExtension.extend({ content: 'paragraph+' })
    const CustomParagraph = ParagraphExtension.extend({
      addOptions() {
        return { HTMLAttributes: { class: 'custom-p' } }
      },
    })
    const CustomText = TextExtension.extend({
      renderMarkdown: node => `[${node.text || ''}]`,
    })

    const resolved = resolveExtensions([CustomDoc, CustomParagraph, CustomText])

    expect(resolved).toContain(CustomDoc)
    expect(resolved).toContain(CustomParagraph)
    expect(resolved).toContain(CustomText)
    expect(resolved.filter(ext => ext.name === 'doc')).toHaveLength(1)
    expect(resolved.filter(ext => ext.name === 'paragraph')).toHaveLength(1)
    expect(resolved.filter(ext => ext.name === 'text')).toHaveLength(1)
    expect(warn).not.toHaveBeenCalled()
  })

  it('omits Paragraph when includeParagraph is false', () => {
    const schema = getSchema([DocumentExtension.extend({ content: 'inline*' })], undefined, {
      includeParagraph: false,
    })

    expect(schema.nodes.doc).toBeDefined()
    expect(schema.nodes.text).toBeDefined()
    expect(schema.nodes.paragraph).toBeUndefined()
  })

  it('still warns on explicit duplicate user extensions', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    resolveExtensions([DocumentExtension, DocumentExtension])

    expect(warn).toHaveBeenCalledWith(expect.stringContaining("'doc'"))
  })

  it('allows creating a working Editor with no extensions', () => {
    const editor = createEditor({ content: '<p>Hello world</p>' })

    expect(editor.schema.nodes.doc).toBeDefined()
    expect(editor.schema.nodes.paragraph).toBeDefined()
    expect(editor.schema.nodes.text).toBeDefined()
    expect(editor.getHTML()).toBe('<p>Hello world</p>')
  })

  it('disables built-in Paragraph via enableCoreExtensions: { paragraph: false }', () => {
    const CustomBlock = Node.create({
      name: 'customBlock',
      group: 'block',
      content: 'inline*',
      parseHTML: () => [{ tag: 'div' }],
      renderHTML: () => ['div', 0],
    })
    const editor = createEditor({
      enableCoreExtensions: { paragraph: false },
      extensions: [CustomBlock],
      content: '<div>Hello</div>',
    })

    expect(editor.schema.nodes.doc).toBeDefined()
    expect(editor.schema.nodes.text).toBeDefined()
    expect(editor.schema.nodes.paragraph).toBeUndefined()
    expect(editor.getHTML()).toBe('<div>Hello</div>')
  })

  it('keeps Document and Text when enableCoreExtensions is false', () => {
    const editor = createEditor({
      enableCoreExtensions: false,
      extensions: [DocumentExtension.extend({ content: 'inline*' })],
    })

    expect(editor.schema.nodes.doc).toBeDefined()
    expect(editor.schema.nodes.text).toBeDefined()
    expect(editor.schema.nodes.paragraph).toBeUndefined()
  })

  it('applies coreExtensionOptions.paragraph to the built-in Paragraph node', () => {
    const editor = createEditor({
      coreExtensionOptions: {
        paragraph: {
          HTMLAttributes: { class: 'core-paragraph' },
        },
      },
      content: '<p>Styled</p>',
    })

    expect(editor.getHTML()).toBe('<p class="core-paragraph">Styled</p>')
  })

  it('omits DocumentExtension fallback when schemaSpec declares a custom topNode', () => {
    const Root = Node.create({ name: 'root' })
    const editor = createEditor({
      extensions: [Root, ParagraphExtension, TextExtension],
      schemaSpec: {
        topNode: 'root',
        nodes: {
          root: { content: 'block+' },
          paragraph: { group: 'block', content: 'inline*' },
          text: { group: 'inline' },
        },
      },
    })

    expect(editor.schema.topNodeType.name).toBe('root')
    expect(editor.schema.nodes.doc).toBeUndefined()
  })
})
