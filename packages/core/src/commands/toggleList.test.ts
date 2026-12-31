import { Editor } from '../Editor.js'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { TextSelection } from '@tiptap/pm/state'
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

    expect(editor.can().toggleOrderedList()).toBe(false)
    expect(editor.commands.toggleOrderedList()).toBe(true)
    expect(editor.getHTML()).toBe('<ol><li><p>Plans</p></li><li><p>a</p></li></ol>')
  })

  it('evaluates the trial against tr.selection when an earlier step moved the selection', () => {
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
      content: '<h1>Title</h1><h2>Plans</h2>',
    })

    // Place the initial selection inside the required leading heading ("Title").
    editor.commands.setTextSelection(2)

    const result = editor
      .chain()
      .command(({ tr, commands }) => {
        // Move the selection on `tr` to "Plans" (second block) before toggling.
        const secondBlockPos = tr.doc.firstChild!.nodeSize + 1
        tr.setSelection(TextSelection.create(tr.doc, secondBlockPos))
        return commands.toggleBulletList()
      })
      .run()

    expect(result).toBe(true)
    expect(editor.getHTML()).toBe('<h1>Title</h1><ul><li><p>Plans</p></li></ul>')
  })
})
