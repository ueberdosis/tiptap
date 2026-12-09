import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { CommandManager } from '../CommandManager.js'
import { Editor } from '../Editor.js'

describe('cut command', () => {
  const createEditor = () => {
    const element = document.createElement('div')
    document.body.appendChild(element)
    return new Editor({
      element,
      extensions: [Document, Paragraph, Text],
      content: '<p>Hello world</p>',
    })
  }

  it('cuts content to start of document', () => {
    const editor = createEditor()

    editor.commands.cut({ from: 7, to: 12 }, 1)

    expect(editor.getHTML()).toBe('<p>worldHello </p>')

    editor.destroy()
  })

  it('cuts content to end of document', () => {
    const editor = createEditor()

    editor.commands.cut({ from: 1, to: 6 }, editor.state.doc.nodeSize - 2)

    expect(editor.getHTML()).toBe('<p> world</p><p>Hello</p>')

    editor.destroy()
  })

  it('cuts content inserted earlier in the chain', () => {
    const editor = createEditor()

    editor.chain().insertContentAt(1, 'X').cut({ from: 1, to: 2 }, 12).run()

    expect(editor.getHTML()).toBe('<p>Hello worldX</p>')

    editor.destroy()
  })

  it('cuts from the command state when it differs from the editor state', () => {
    const editor = createEditor()
    const state = editor.state.apply(editor.state.tr.insertText('abc', 1, 12))
    const manager = new CommandManager({ editor, state })
    const { tr } = state

    manager.buildProps(tr).commands.cut({ from: 1, to: 2 }, 3)

    expect(tr.doc.textContent).toBe('bac')
    expect(editor.state.doc.textContent).toBe('Hello world')

    editor.destroy()
  })
})
