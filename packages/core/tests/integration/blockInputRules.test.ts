import { Editor } from '@tiptap/core'
import Blockquote from '@tiptap/extension-blockquote'
import Document from '@tiptap/extension-document'
import HardBreak from '@tiptap/extension-hard-break'
import { BulletList, ListItem, TaskItem, TaskList } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test'

describe('block input rules with hard breaks', () => {
  let editor: Editor

  beforeEach(() => {
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        HardBreak,
        BulletList,
        ListItem,
        TaskList,
        TaskItem,
        Blockquote,
      ],
    })
  })

  afterEach(() => {
    editor.destroy()
  })

  function typeText(text: string) {
    const { view } = editor

    for (const char of text) {
      const { from, to } = view.state.selection

      if (!view.someProp('handleTextInput', handler => handler(view, from, to, char))) {
        view.dispatch(view.state.tr.insertText(char))
      }
    }
  }

  describe.each([
    { shortcut: '- ', node: 'bulletList' },
    { shortcut: '> ', node: 'blockquote' },
    { shortcut: '[ ] ', node: 'taskList' },
  ])('$node input rule', ({ shortcut, node }) => {
    it.each([
      { breaks: 1, spaces: '' },
      { breaks: 2, spaces: '' },
      { breaks: 1, spaces: '  ' },
    ])('preserves $breaks hard break(s) followed by "$spaces"', ({ breaks, spaces }) => {
      for (let index = 0; index < breaks; index += 1) {
        expect(editor.commands.setHardBreak()).toBe(true)
      }

      typeText(spaces + shortcut)

      expect(editor.getJSON().content).toEqual([
        {
          type: 'paragraph',
          content: [
            ...Array.from({ length: breaks }, () => ({ type: 'hardBreak' })),
            { type: 'text', text: spaces + shortcut },
          ],
        },
      ])
    })

    it.each(['', '  ', '\u00a0'])('still applies at the paragraph start after "%s"', spaces => {
      typeText(spaces + shortcut)

      expect(editor.state.doc.firstChild?.type.name).toBe(node)
    })
  })

  it('still creates a bullet list on Enter', () => {
    typeText('-')

    const { view } = editor

    expect(
      view.someProp('handleKeyDown', handler =>
        handler(view, new KeyboardEvent('keydown', { key: 'Enter' })),
      ),
    ).toBe(true)
    expect(editor.state.doc.firstChild?.type.name).toBe('bulletList')
  })
})
