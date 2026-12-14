import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { history, undo } from '@tiptap/pm/history'
import { Plugin, TextSelection } from '@tiptap/pm/state'
import type { DirectEditorProps } from '@tiptap/pm/view'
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

  it('leaves an input rule alone after an earlier dispatch changes the document', () => {
    const PrefixAndUndo = Extension.create({
      name: 'prefixAndUndoInputRule',
      addInputRules() {
        return [textInputRule({ find: /X$/, replace: 'A' })]
      },
      addKeyboardShortcuts() {
        return {
          F8: ({ editor }) => {
            const { view } = editor
            view.dispatch(view.state.tr.insertText('Y', 1))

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

    expect(editor.getText()).toBe('YOnAe')
  })

  it('keeps captured edits away from the editor dispatch callback until commit', () => {
    const onDispatch = vi.fn()
    const onApply = vi.fn()
    const editorProps: Partial<DirectEditorProps> = {
      dispatchTransaction(transaction) {
        onDispatch()
        this.updateState(this.state.apply(transaction))
      },
    }
    editor = createEditor({ editorProps })
    editor.registerPlugin(
      new Plugin({
        state: {
          init: () => null,
          apply() {
            onApply()

            return null
          },
        },
      }),
    )
    editor.setOptions({ editable: false })

    expect(editor.can().keyboardShortcut('F8')).toBe(true)
    expect(editor.getText()).toBe('One')
    expect(onDispatch).not.toHaveBeenCalled()
    expect(onApply).not.toHaveBeenCalled()

    expect(editor.commands.keyboardShortcut('F8')).toBe(true)
    expect(editor.getText()).toBe('BOne')
    expect(onDispatch).toHaveBeenCalledOnce()
    expect(onApply).toHaveBeenCalledOnce()
  })

  it('respects extension middleware that blocks a dispatch during capture', () => {
    const BlockReplacement = Extension.create({
      name: 'blockReplacement',
      dispatchTransaction({ transaction, next }) {
        if (transaction.doc.textContent !== 'BOne') {
          next(transaction)
        }
      },
    })
    editor = createEditor({
      extensions: [Document, Paragraph, Text, TestShortcuts, BlockReplacement],
    })

    editor.commands.keyboardShortcut('F8')

    expect(editor.getText()).toBe('AOne')
  })

  it('keeps a plugin registered between dispatches without rendering pending edits', () => {
    const plugin = new Plugin({
      state: {
        init: (_, state) => state.doc.textContent,
        apply: (_, text) => text,
      },
    })
    const RegisterPlugin = Extension.create({
      name: 'registerPluginInShortcut',
      addKeyboardShortcuts() {
        return {
          F8: ({ editor }) => {
            const { view } = editor
            view.dispatch(view.state.tr.insertText('A', 1))
            editor.registerPlugin(plugin)

            expect(view.dom.textContent).toBe('One')
            expect(view.state.doc.textContent).toBe('AOne')

            const end = view.state.doc.content.size - 1
            view.dispatch(view.state.tr.insertText('B', end))

            return true
          },
        }
      },
    })
    editor = createEditor({ extensions: [Document, Paragraph, Text, RegisterPlugin] })

    editor.commands.keyboardShortcut('F8')

    expect(editor.getText()).toBe('AOneB')
    expect(editor.view.dom.textContent).toBe('AOneB')
    expect(plugin.getState(editor.state)).toBe('One')
  })

  it.each(['registration', 'options', 'nested options'] as const)(
    'rebases plugin view dispatches during %s',
    refresh => {
      let dispatchOnRefresh = false
      const onTransaction = vi.fn()
      const plugin = new Plugin({
        view(view) {
          const dispatch = () => {
            if (dispatchOnRefresh) {
              dispatchOnRefresh = false
              const end = view.state.doc.content.size - 1
              view.dispatch(view.state.tr.insertText('B', end))
            }
          }

          dispatch()
          return { update: dispatch }
        },
      })
      const RefreshPlugin = Extension.create({
        name: 'refreshPlugin',
        addKeyboardShortcuts() {
          return {
            F8: ({ editor }) => {
              const { view } = editor
              view.dispatch(view.state.tr.insertText('A', 1))
              dispatchOnRefresh = true

              if (refresh === 'registration') {
                editor.registerPlugin(plugin)
              } else if (refresh === 'options') {
                editor.setOptions({ editable: false })
              } else {
                editor.commands.keyboardShortcut('F9')
              }

              expect(view.state.doc.textContent).toBe('AOneB')
              expect(view.dom.textContent).toBe('One')
              view.dispatch(view.state.tr.insertText('C', view.state.doc.content.size - 1))
              return true
            },
            F9: ({ editor }) => {
              editor.setOptions({ editable: false })
              return true
            },
          }
        },
      })
      editor = createEditor({
        extensions: [Document, Paragraph, Text, RefreshPlugin],
        onTransaction,
      })
      if (refresh !== 'registration') {
        editor.registerPlugin(plugin)
      }

      expect(editor.commands.keyboardShortcut('F8')).toBe(true)
      expect(editor.getText()).toBe('AOneBC')
      expect(editor.state.plugins).toContain(plugin)
      expect(onTransaction).toHaveBeenCalledOnce()
    },
  )

  it('preserves the staged selection across an edit from a plugin view', () => {
    const InsertThroughPlugin = Extension.create({
      name: 'insertThroughPlugin',
      addKeyboardShortcuts() {
        return {
          F8: ({ editor }) => {
            const { view } = editor
            view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 4)))
            editor.registerPlugin(
              new Plugin({
                view(pluginView) {
                  pluginView.dispatch(pluginView.state.tr.insertText('B', 1))
                  return {}
                },
              }),
            )
            view.dispatch(view.state.tr.insertText('C'))
            return true
          },
        }
      },
    })
    editor = createEditor({ extensions: [Document, Paragraph, Text, InsertThroughPlugin] })

    editor.commands.keyboardShortcut('F8')

    expect(editor.getText()).toBe('BOneC')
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
