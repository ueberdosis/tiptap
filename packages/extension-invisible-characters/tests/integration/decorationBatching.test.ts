import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import InvisibleCharacters from '@tiptap/extension-invisible-characters'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { DecorationSet } from '@tiptap/pm/view'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

describe('invisible characters decoration batching', () => {
  let editor: Editor

  afterEach(() => {
    editor.destroy()
    vi.restoreAllMocks()
  })

  it('adds decorations once per builder, not once per marker', () => {
    const add = vi.spyOn(DecorationSet.prototype, 'add')

    editor = new Editor({
      element: document.body.appendChild(document.createElement('div')),
      extensions: [Document, Paragraph, Text, InvisibleCharacters],
      content: '<p>a b c</p>'.repeat(50),
    })

    // one call each for the space, hard break and paragraph builders
    expect(add.mock.calls.length).toBeLessThanOrEqual(3)
    expect(editor.view.dom.querySelectorAll('.tiptap-invisible-character--space')).toHaveLength(100)
    expect(editor.view.dom.querySelectorAll('.tiptap-invisible-character--paragraph')).toHaveLength(
      50,
    )

    editor.commands.insertContentAt(2, ' ')

    expect(editor.view.dom.querySelectorAll('.tiptap-invisible-character--space')).toHaveLength(101)
    expect(editor.view.dom.querySelectorAll('.tiptap-invisible-character--paragraph')).toHaveLength(
      50,
    )
  })
})
