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
  it('rejects a view without the configured plugins before replacing the current view', () => {
    const host = document.createElement('div')
    const editor = new Editor({ element: host, extensions: [Doc, Paragraph, Text] })
    const original = editor.view
    const external = new EditorView(null, { state: EditorState.create({ schema: editor.schema }) })

    expect(() => editor.attachView(external)).toThrow('configurePlugins')
    expect(editor.view).toBe(original)
    expect(original.isDestroyed).toBe(false)

    external.destroy()
    editor.destroy()
  })

  it('remounts the configured plugins at the original host after attaching an external view', () => {
    const host = document.createElement('div')
    const editor = new Editor({ element: host, extensions: [Doc, Paragraph, Text] })
    const state = editor.configurePlugins()
    const external = new EditorView(null, { state })

    editor.attachView(external)
    editor.mount(host)

    expect(editor.view.dom.parentElement).toBe(host)
    expect(editor.state.plugins).toEqual(state.plugins)
    expect(external.isDestroyed).toBe(false)

    external.destroy()
    editor.destroy()
  })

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

  it('keeps transactions dispatched before attachView instead of overwriting them', () => {
    const editor = new Editor({
      element: null,
      extensions: [Doc, Paragraph, Text],
      content: '<p></p>',
    })

    const state = editor.configurePlugins()
    const host = document.createElement('div')
    document.body.appendChild(host)

    const externalView = new EditorView(host, {
      state,
      dispatchTransaction: editor.getDispatchTransaction(),
    })

    // Simulate a plugin dispatching via the editor before attachView runs.
    editor.getDispatchTransaction()(editor.state.tr.insertText('Synced', 1))
    editor.attachView(externalView)

    expect(editor.getText()).toBe('Synced')
    expect(externalView.state.doc.textContent).toBe('Synced')

    externalView.destroy()
    editor.destroy()
  })
})
