import { Editor, Extension, Mark } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { history, redo, undo, redoDepth } from '@tiptap/pm/history'
import { Plugin, TextSelection } from '@tiptap/pm/state'
import type { DirectEditorProps } from '@tiptap/pm/view'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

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
    }
  },
})

const createEditor = (options: Partial<Editor['options']> = {}) =>
  new Editor({
    extensions: [Document, Paragraph, Text, TestShortcuts],
    content: '<p>One</p>',
    ...options,
  })

describe('keyboard shortcut view integration', () => {
  let editor: Editor

  afterEach(() => editor.destroy())

  it('commits explicit selection and marks from separate dispatches without steps', () => {
    const TestMark = Mark.create({ name: 'testMark' })
    const CursorAndMarks = Extension.create({
      name: 'cursorAndMarks',
      addKeyboardShortcuts() {
        return {
          F8: ({ editor }) => {
            const { view } = editor
            view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 4)))
            view.dispatch(view.state.tr.setStoredMarks([editor.schema.marks.testMark.create()]))
            return true
          },
        }
      },
    })
    const editorProps: Partial<DirectEditorProps> = {
      dispatchTransaction(transaction) {
        this.updateState(this.state.apply(transaction))
      },
    }
    editor = createEditor({
      extensions: [Document, Paragraph, Text, TestMark, CursorAndMarks],
      editorProps,
    })
    editor.commands.keyboardShortcut('F8')

    expect(editor.state.selection.from).toBe(4)
    expect(editor.state.storedMarks?.map(mark => mark.type.name)).toEqual(['testMark'])
  })

  it.each(['direct', 'after selection', 'followed by edit'] as const)(
    'preserves redo only when the history transaction commits unchanged (%s)',
    mode => {
      const TestHistory = Extension.create({
        name: 'testHistory',
        addProseMirrorPlugins: () => [history()],
        addKeyboardShortcuts() {
          return {
            'Mod-z': ({ editor }) => {
              const { view } = editor
              if (mode === 'after selection') {
                view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1)))
              }
              return undo(view.state, view.dispatch)
            },
          }
        },
      })
      const editorProps: Partial<DirectEditorProps> = {
        dispatchTransaction(transaction) {
          this.updateState(this.state.apply(transaction))
        },
      }
      editor = createEditor({ extensions: [Document, Paragraph, Text, TestHistory], editorProps })
      editor.commands.insertContentAt(3, 'X')

      if (mode === 'followed by edit') {
        editor.chain().keyboardShortcut('Mod-z').insertContentAt(1, 'Y').run()
        expect(editor.getText()).toBe('YOne')
        expect(redoDepth(editor.state)).toBe(0)
      } else {
        editor.commands.keyboardShortcut('Mod-z')
        expect(editor.getText()).toBe('One')
        expect(redo(editor.state, editor.view.dispatch)).toBe(true)
        expect(editor.getText()).toBe('OnXe')
      }
    },
  )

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
})
