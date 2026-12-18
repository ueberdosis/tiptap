import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { history, undo } from '@tiptap/pm/history'
import { Plugin, TextSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Extension } from '../Extension.js'
import { textInputRule } from '../inputRules/textInputRule.js'
import type { EditorOptions } from '../types.js'

const TestHistory = Extension.create({
  name: 'testHistory',
  addProseMirrorPlugins() {
    return [history()]
  },
  addKeyboardShortcuts() {
    return {
      'Mod-z': ({ editor }) => undo(editor.view.state, editor.view.dispatch),
    }
  },
})

const TestShortcuts = Extension.create({
  name: 'testShortcuts',
  addKeyboardShortcuts() {
    return {
      F8: ({ editor }) => {
        const { view } = editor
        view.dispatch(view.state.tr.insertText('A'))

        const { from } = editor.state.selection

        if (view.state.doc.textBetween(from - 1, from) === 'A') {
          view.dispatch(view.state.tr.insertText('B', from - 1, from))
        }

        return true
      },
      F9: ({ editor }) => {
        const { view } = editor
        view.dispatch(view.state.tr.insertText('A'))

        throw new Error(editor.state.doc.textContent)
      },
      F10: ({ editor }) => {
        const { view } = editor
        view.dispatch(view.state.tr.insertText('C'))
        editor.commands.keyboardShortcut('F8')
        view.dispatch(view.state.tr.insertText('D'))

        return true
      },
    }
  },
})

const createEditor = (options: Partial<EditorOptions> = {}) =>
  new Editor({
    extensions: [Document, Paragraph, Text, TestShortcuts],
    content: '<p>One</p>',
    ...options,
  })

describe('keyboardShortcut', () => {
  let editor: Editor

  afterEach(() => editor.destroy())

  it('lets a later dispatch edit text inserted by an earlier dispatch', () => {
    const onTransaction = vi.fn()
    editor = createEditor({ onTransaction })

    expect(editor.commands.keyboardShortcut('F8')).toBe(true)
    expect(editor.getText()).toBe('BOne')
    expect(onTransaction).toHaveBeenCalledOnce()
  })

  it('rebases sequential shortcut edits onto pending chain edits', () => {
    editor = createEditor()
    editor.commands.setTextSelection(3)

    expect(editor.chain().insertContentAt(1, '!').keyboardShortcut('F8').run()).toBe(true)
    expect(editor.getText()).toBe('!OnBe')
  })

  it('undoes a committed edit when Mod-z follows a pending insertion', () => {
    editor = createEditor({ extensions: [Document, Paragraph, Text, TestHistory] })
    editor.commands.insertContentAt(3, 'X')
    expect(editor.getText()).toBe('OnXe')

    editor.chain().insertContentAt(1, 'Y').keyboardShortcut('Mod-z').run()

    expect(editor.getText()).toBe('YOne')
  })

  it.each([false, true])('keeps undo positions with plugin refresh %s', refresh => {
    const PrefixAndUndo = Extension.create({
      name: 'prefixAndUndo',
      addKeyboardShortcuts() {
        return {
          F8: ({ editor }) => {
            const { view } = editor
            view.dispatch(view.state.tr.insertText('Y', 1).setMeta('addToHistory', false))

            if (refresh) {
              editor.registerPlugin(new Plugin({}))
            }

            return undo(view.state, view.dispatch)
          },
        }
      },
    })
    editor = createEditor({ extensions: [Document, Paragraph, Text, TestHistory, PrefixAndUndo] })
    editor.commands.insertContentAt(3, 'X')
    expect(editor.getText()).toBe('OnXe')

    editor.commands.keyboardShortcut('F8')

    expect(editor.getText()).toBe('YOne')
  })

  it.each([
    ['document', 'YOnAe'],
    ['selection', 'OnAe'],
    ['neither', 'OnXe'],
  ])('handles input-rule undo after a change to %s', (change, expected) => {
    const PrefixAndUndo = Extension.create({
      name: 'prefixAndUndoInputRule',
      addInputRules() {
        return [textInputRule({ find: /X$/, replace: 'A' })]
      },
      addKeyboardShortcuts() {
        return {
          F8: ({ editor }) => {
            const { view } = editor
            if (change === 'document') {
              view.dispatch(view.state.tr.insertText('Y', 1))
            } else if (change === 'selection') {
              view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1)))
            }

            return editor.commands.undoInputRule()
          },
        }
      },
    })
    editor = createEditor({ extensions: [Document, Paragraph, Text, PrefixAndUndo] })
    const { view } = editor
    view.someProp('handleTextInput', handler =>
      handler(view, 3, 3, 'X', () => view.state.tr.insertText('X', 3)),
    )
    expect(editor.getText()).toBe('OnAe')
    expect(editor.can().undoInputRule()).toBe(true)

    editor.commands.keyboardShortcut('F8')

    expect(editor.getText()).toBe(expected)
  })

  it('rebases transactions prepared from the same starting document', () => {
    const PreparedEdits = Extension.create({
      name: 'preparedEdits',
      addKeyboardShortcuts() {
        return {
          F8: ({ editor }) => {
            const { view } = editor
            const append = view.state.tr.insertText('B', 4)
            const prepend = view.state.tr.insertText('A', 1)
            view.dispatch(append)
            view.dispatch(prepend)
            return true
          },
        }
      },
    })
    editor = createEditor({ extensions: [Document, Paragraph, Text, PreparedEdits] })

    editor.commands.keyboardShortcut('F8')

    expect(editor.getText()).toBe('AOneB')
  })

  it('restores the editor state when the handler throws', () => {
    editor = createEditor()
    const state = editor.state

    expect(() => editor.commands.keyboardShortcut('F9')).toThrow('AOne')
    expect(editor.state).toBe(state)

    editor.commands.keyboardShortcut('F8')
    expect(editor.getText()).toBe('BOne')
  })

  it('resumes capture after a nested shortcut', () => {
    const onTransaction = vi.fn()
    editor = createEditor({ onTransaction })

    editor.commands.keyboardShortcut('F10')

    expect(editor.getText()).toBe('CBDOne')
    expect(onTransaction).toHaveBeenCalledOnce()
  })
})
