import { EditorState } from '@tiptap/pm/state'
import { EditorView } from '@tiptap/pm/view'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from './Editor.js'
import { Node } from './Node.js'

const Doc = Node.create({ name: 'doc', topNode: true, content: 'paragraph+' })
const Paragraph = Node.create({
  name: 'paragraph',
  group: 'block',
  content: 'text*',
  parseHTML: () => [{ tag: 'p' }],
  renderHTML: () => ['p', 0],
})
const Text = Node.create({ name: 'text' })

afterEach(() => {
  document.head.innerHTML = ''
  document.body.innerHTML = ''
})

describe('Editor external view lifecycle', () => {
  it('attaches and detaches an external view without destroying it and notifies viewSync', () => {
    const editor = new Editor({
      element: null,
      extensions: [Doc, Paragraph, Text],
      content: '<p>Hello</p>',
    })
    const syncListener = vi.fn()
    const unsubscribe = editor.subscribeViewSync(syncListener)

    // React dev prop inspection must not throw on the unmounted view proxy.
    expect((editor.view as any).$$typeof).toBeUndefined()
    expect((editor.view as any)[Symbol.toStringTag]).toBeUndefined()

    const host = document.createElement('div')
    document.body.appendChild(host)
    const state = editor.configurePlugins()
    const externalView = new EditorView(host, {
      state: EditorState.create({ schema: editor.schema, doc: state.doc, plugins: state.plugins }),
    })

    editor.attachView(externalView)
    expect(editor.isMounted).toBe(true)
    expect((externalView.dom as any).editor).toBe(editor)
    expect(syncListener).toHaveBeenCalled()

    syncListener.mockClear()
    editor.detachView(externalView)
    expect(editor.isMounted).toBe(false)
    expect(externalView.isDestroyed).toBe(false)
    expect((externalView.dom as any).editor).toBeUndefined()
    expect(syncListener).toHaveBeenCalled()

    unsubscribe()
    externalView.destroy()
    editor.destroy()
  })
})
