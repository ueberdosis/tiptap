import { Editor } from '../Editor.js'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

let editor: Editor | null = null

afterEach(() => {
  editor?.destroy()
  editor = null
})

describe('toggleList', () => {
  it('does not modify the document when clearNodes and wrapInList still fail', () => {
    editor = new Editor({
      extensions: [
        Document.extend({ content: 'heading block*' }),
        Paragraph,
        Heading,
        Text,
        BulletList,
        OrderedList,
        ListItem,
      ],
      content: '<h1>Title</h1><h2>Plans</h2><ul><li><p>a</p></li></ul>',
    })

    const before = editor.getHTML()
    editor.commands.selectAll()

    expect(editor.can().toggleOrderedList()).toBe(false)
    expect(editor.commands.toggleOrderedList()).toBe(false)
    expect(editor.getHTML()).toBe(before)

    expect(editor.can().toggleBulletList()).toBe(false)
    expect(editor.commands.toggleBulletList()).toBe(false)
    expect(editor.getHTML()).toBe(before)
  })

  it('still clears nodes and wraps valid selections in a list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Heading, Text, BulletList, OrderedList, ListItem],
      content: '<h2>Plans</h2><ul><li><p>a</p></li></ul>',
    })

    editor.commands.selectAll()

    expect(editor.commands.toggleOrderedList()).toBe(true)
    expect(editor.getHTML()).toBe('<ol><li><p>Plans</p></li><li><p>a</p></li></ol>')
  })

  it('keeps can() false when clearNodes + wrapInList fails and true when it succeeds', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Heading, Text, BulletList, OrderedList, ListItem],
      content: '<p>Plans</p><p>a</p>',
    })

    editor.commands.selectAll()

    expect(editor.can().toggleOrderedList()).toBe(true)
    expect(editor.commands.toggleOrderedList()).toBe(true)
    expect(editor.getHTML()).toBe('<ol><li><p>Plans</p></li><li><p>a</p></li></ol>')
  })
})
