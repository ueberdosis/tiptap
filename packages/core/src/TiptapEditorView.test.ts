import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Plugin } from '@tiptap/pm/state'
import type { DirectEditorProps } from '@tiptap/pm/view'
import { expect, it, vi } from 'vite-plus/test'

import { Editor } from './Editor.js'

function createEditor(onDestroy: () => void, editorProps: Partial<DirectEditorProps> = {}) {
  return new Editor({
    editorProps,
    extensions: [
      Document,
      Text,
      Paragraph.extend({
        addNodeView() {
          return () => {
            const dom = document.createElement('p')

            return { dom, contentDOM: dom, destroy: onDestroy }
          }
        },
      }),
    ],
    content: '<p>a</p>',
  })
}

it('renders edits made while clearing node views and filters transactions as usual', () => {
  const destroy = vi.fn()
  const editor = createEditor(destroy)
  const updates: string[][] = []
  const transactions: string[] = []
  editor.registerPlugin(
    new Plugin({
      filterTransaction: tr => !tr.getMeta('ignore'),
      view: () => ({
        update(view, previousState) {
          if (!previousState.doc.eq(view.state.doc)) {
            updates.push([
              previousState.doc.textContent,
              view.state.doc.textContent,
              view.dom.textContent ?? '',
            ])
          }
        },
      }),
    }),
  )
  editor.on('transaction', ({ editor: current }) =>
    transactions.push(current.state.doc.textContent),
  )

  try {
    destroy.mockImplementationOnce(() => {
      editor.view.dispatch(editor.state.tr.insertText('b', 2))
      expect(editor.state.doc.textContent).toBe('ab')
      editor.view.dispatch(editor.state.tr.insertText('!', 3).setMeta('ignore', true))
      editor.view.dispatch(editor.state.tr.insertText('c', 3))
      expect(editor.state.doc.textContent).toBe('abc')
    })
    editor.clearNodeViews()

    expect(editor.view.state).toBe(editor.state)
    expect(editor.view.dom.textContent).toBe('abc')
    expect(transactions).toEqual(['ab', 'abc'])
    expect(updates).toEqual([['a', 'abc', 'abc']])
  } finally {
    editor.destroy()
  }
})

it('preserves consecutive edits from a custom dispatchTransaction during node view teardown', () => {
  const destroy = vi.fn()
  const editor = createEditor(destroy, {
    dispatchTransaction(tr) {
      this.updateState(this.state.apply(tr))
    },
  })
  const { view } = editor

  try {
    editor.commands.setContent('<p>a</p><p>x</p>')
    for (const edits of ['bc', 'de']) {
      destroy.mockImplementationOnce(() => {
        for (const text of edits) {
          const { state } = view
          view.dispatch(state.tr.insertText(text, state.doc.firstChild!.nodeSize - 1))
        }
      })
    }
    editor.clearNodeViews()

    expect(view.state.doc.textContent).toBe('abcdex')
    expect(view.dom.textContent).toBe('abcdex')
  } finally {
    editor.destroy()
  }
})

it('can destroy the editor from a node view being cleared', () => {
  const destroy = vi.fn()
  const editor = createEditor(destroy)
  const view = editor.view
  const destroyPlugin = vi.fn()
  editor.registerPlugin(new Plugin({ view: () => ({ destroy: destroyPlugin }) }))
  destroy.mockClear()
  destroy.mockImplementationOnce(() => editor.destroy())

  editor.clearNodeViews()

  expect(editor.isDestroyed).toBe(true)
  expect(view.isDestroyed).toBe(true)
  expect(destroy).toHaveBeenCalledOnce()
  expect(destroyPlugin).toHaveBeenCalledOnce()
})

it('keeps an edit when a node view unmounts the editor before drawing it', () => {
  const destroy = vi.fn()
  const editor = createEditor(destroy)
  destroy.mockImplementationOnce(() => {
    editor.view.dispatch(editor.state.tr.insertText('b', 2))
    editor.unmount()
  })

  try {
    editor.clearNodeViews()
    expect(editor.state.doc.textContent).toBe('ab')
    editor.mount(document.createElement('div'))
    expect(editor.view.dom.textContent).toBe('ab')
  } finally {
    editor.destroy()
  }
})
