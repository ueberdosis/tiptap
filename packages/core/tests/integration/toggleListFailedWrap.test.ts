import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import { StarterKit } from '@tiptap/starter-kit'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content = '<h1>Title</h1><h2>Plans</h2><ul><li><p>a</p></li></ul>'

describe('toggleList with a schema that needs a heading first', () => {
  let editor: Editor

  const createEditor = () => {
    editor = new Editor({
      extensions: [
        Document.extend({ content: 'heading block*' }),
        StarterKit.configure({ document: false, trailingNode: false }),
      ],
      content,
    })
    editor.commands.selectAll()
    return editor
  }

  afterEach(() => editor.destroy())

  it.each(['toggleBulletList', 'toggleOrderedList'] as const)(
    '%s changes nothing when the selection cannot be wrapped',
    command => {
      createEditor()

      expect(editor.can()[command]()).toBe(false)
      expect(editor.commands[command]()).toBe(false)
      expect(editor.getHTML()).toBe(content)
    },
  )

  it('changes nothing inside a chain', () => {
    createEditor()

    expect(editor.chain().toggleOrderedList().run()).toBe(false)
    expect(editor.getHTML()).toBe(content)
  })

  it('still turns a heading below the first one into a list', () => {
    createEditor()
    editor.commands.setTextSelection(9)

    expect(editor.commands.toggleBulletList()).toBe(true)
    expect(editor.getHTML()).toBe('<h1>Title</h1><ul><li><p>Plans</p></li><li><p>a</p></li></ul>')
  })
})
