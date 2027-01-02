import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Mark } from '../Mark.js'

const Tint = Mark.create({
  name: 'tint',
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: element => element.getAttribute('data-color'),
        renderHTML: attributes => ({ 'data-color': attributes.color }),
      },
    }
  },
  parseHTML() {
    return [{ tag: 'span[data-color]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', HTMLAttributes, 0]
  },
})

const createEditor = (content: string) =>
  new Editor({
    content,
    extensions: [Document, Paragraph, Text, Tint],
  })

describe('updateAttributes', () => {
  it('updates the mark on a selection that starts inside a marked text run', () => {
    const editor = createEditor('<p><span data-color="blue">Hello world</span></p>')

    editor.commands.setTextSelection({ from: 7, to: 12 })

    expect(editor.commands.updateAttributes('tint', { color: 'red' })).toBe(true)
    expect(editor.getHTML()).toBe(
      '<p><span data-color="blue">Hello </span><span data-color="red">world</span></p>',
    )

    editor.destroy()
  })

  it('updates the mark on a selection that starts at the beginning of a marked text run', () => {
    const editor = createEditor('<p><span data-color="blue">Hello world</span></p>')

    editor.commands.setTextSelection({ from: 1, to: 6 })

    expect(editor.commands.updateAttributes('tint', { color: 'red' })).toBe(true)
    expect(editor.getHTML()).toBe(
      '<p><span data-color="red">Hello</span><span data-color="blue"> world</span></p>',
    )

    editor.destroy()
  })

  it('updates only the selected text across marks with different attributes', () => {
    const editor = createEditor(
      '<p><span data-color="blue">Hello</span><span data-color="green">world</span></p>',
    )

    editor.commands.setTextSelection({ from: 3, to: 8 })

    expect(editor.commands.updateAttributes('tint', { color: 'red' })).toBe(true)
    expect(editor.getHTML()).toBe(
      '<p><span data-color="blue">He</span><span data-color="red">llowo</span><span data-color="green">rld</span></p>',
    )

    editor.destroy()
  })

  it('does not change the document when the command is checked', () => {
    const editor = createEditor('<p><span data-color="blue">Hello world</span></p>')

    editor.commands.setTextSelection({ from: 7, to: 12 })

    expect(editor.can().updateAttributes('tint', { color: 'red' })).toBe(true)
    expect(editor.getHTML()).toBe('<p><span data-color="blue">Hello world</span></p>')

    editor.destroy()
  })
})
