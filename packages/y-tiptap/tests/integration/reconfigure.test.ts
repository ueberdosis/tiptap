import type { Node } from 'prosemirror-model'
import { EditorState, Plugin } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { ySyncPlugin } from '@tiptap/y-tiptap'
import * as Y from 'yjs'
import { createTestView } from '../utils/createTestView.js'
import { schema } from '../utils/testSchema.js'

const paragraphs = (count: number, prefix: string) =>
  Array.from({ length: count }, (_, index) =>
    schema.node('paragraph', undefined, schema.text(`${prefix} ${index}`)),
  )

const topLevelNodes = (view: EditorView) => {
  const nodes: Node[] = []
  view.state.doc.forEach(node => nodes.push(node))
  return nodes
}

// Same as editor.registerPlugin(): every plugin view is destroyed and created again
const addPlugin = (view: EditorView) =>
  view.updateState(view.state.reconfigure({ plugins: [...view.state.plugins, new Plugin({})] }))

describe('reconfiguring the editor state', () => {
  const documents: Y.Doc[] = []
  const views: EditorView[] = []

  const setup = () => {
    const local = new Y.Doc()
    const remote = new Y.Doc()
    local.on('update', (update: Uint8Array, origin: unknown) => {
      if (origin !== remote) Y.applyUpdate(remote, update, local)
    })
    remote.on('update', (update: Uint8Array, origin: unknown) => {
      if (origin !== local) Y.applyUpdate(local, update, remote)
    })
    const view = createTestView(local)
    const remoteView = createTestView(remote)
    documents.push(local, remote)
    views.push(view, remoteView)
    view.dispatch(
      view.state.tr.replaceWith(0, view.state.doc.content.size, paragraphs(20, 'block')),
    )

    return { view, remoteView, remote }
  }

  afterEach(() => {
    views.forEach(view => view.destroy())
    documents.forEach(document => document.destroy())
    views.length = 0
    documents.length = 0
  })

  it('keeps the document nodes', () => {
    const { view } = setup()
    const before = topLevelNodes(view)

    addPlugin(view)

    expect(topLevelNodes(view)).toEqual(before)
    topLevelNodes(view).forEach((node, index) => expect(node).toBe(before[index]))
  })

  it('keeps the document nodes when plugins are added in separate ticks', async () => {
    const { view } = setup()
    const before = topLevelNodes(view)

    addPlugin(view)
    await Promise.resolve()
    addPlugin(view)

    expect(topLevelNodes(view)).toHaveLength(before.length)
    topLevelNodes(view).forEach((node, index) => expect(node).toBe(before[index]))
  })

  it('keeps the document nodes after a remote change', () => {
    const { view, remoteView } = setup()
    remoteView.dispatch(remoteView.state.tr.insertText('remote ', 1))
    const before = topLevelNodes(view)

    addPlugin(view)

    expect(topLevelNodes(view)).toHaveLength(before.length)
    topLevelNodes(view).forEach((node, index) => expect(node).toBe(before[index]))
  })

  it('keeps the DOM of unchanged blocks when a remote change follows', () => {
    const { view, remoteView } = setup()
    addPlugin(view)
    const before = Array.from(view.dom.children)

    remoteView.dispatch(remoteView.state.tr.insert(0, paragraphs(12, 'remote')))

    const after = Array.from(view.dom.children)
    expect(after).toHaveLength(before.length + 12)
    after.slice(12).forEach((element, index) => expect(element).toBe(before[index]))
  })

  it('drops a change appended during a remote update when its plugin is removed', () => {
    const { view, remoteView, remote } = setup()
    let hasAppended = false
    const appendPlugin = new Plugin({
      appendTransaction: (_transactions, _oldState, state) => {
        if (hasAppended) return null
        hasAppended = true
        return state.tr.insertText('appended ', 1)
      },
    })
    view.updateState(view.state.reconfigure({ plugins: [...view.state.plugins, appendPlugin] }))

    remoteView.dispatch(remoteView.state.tr.insertText('remote ', 1))
    expect(view.state.doc.textContent).toContain('appended')

    view.updateState(
      view.state.reconfigure({
        plugins: view.state.plugins.filter(plugin => plugin !== appendPlugin),
      }),
    )
    expect(view.state.doc.textContent).not.toContain('appended')

    view.dispatch(view.state.tr.insertText('local ', view.state.doc.content.size - 1))
    expect(remote.getXmlFragment('prosemirror').toString()).not.toContain('appended')
  })

  it('drops a change appended during mount when its plugin is removed', () => {
    const { remote } = setup()
    const local = new Y.Doc()
    Y.applyUpdate(local, Y.encodeStateAsUpdate(remote))
    local.on('update', (update: Uint8Array) => Y.applyUpdate(remote, update, local))
    documents.push(local)
    let hasAppended = false
    const appendPlugin = new Plugin({
      appendTransaction: (_transactions, _oldState, state) => {
        if (hasAppended) return null
        hasAppended = true
        return state.tr.insertText('appended ', 1)
      },
    })
    const view = new EditorView(null, {
      state: EditorState.create({
        schema,
        plugins: [ySyncPlugin(local.getXmlFragment('prosemirror')), appendPlugin],
      }),
    })
    views.push(view)
    expect(view.state.doc.textContent).toContain('appended')

    view.updateState(
      view.state.reconfigure({
        plugins: view.state.plugins.filter(plugin => plugin !== appendPlugin),
      }),
    )
    expect(view.state.doc.textContent).not.toContain('appended')

    view.dispatch(view.state.tr.insertText('local ', view.state.doc.content.size - 1))
    expect(remote.getXmlFragment('prosemirror').toString()).toContain('local ')
    expect(remote.getXmlFragment('prosemirror').toString()).not.toContain('appended')
  })

  it('shows remote changes made while no view was attached to the state', () => {
    const { view, remoteView, remote } = setup()
    const { state } = view
    view.destroy()

    remoteView.dispatch(remoteView.state.tr.insertText('remote ', 1))
    const newView = new EditorView(null, { state })
    views.push(newView)

    expect(newView.state.doc.textContent).toContain('remote block 0')

    newView.dispatch(newView.state.tr.insertText('local ', newView.state.doc.content.size - 1))
    const remoteContent = remote.getXmlFragment('prosemirror').toString()
    expect(remoteContent).toContain('remote block 0')
    expect(remoteContent).toContain('local ')
    expect(remoteView.state.doc.textContent).toContain('remote block 0')
    expect(remoteView.state.doc.textContent).toContain('local ')
  })

  it('shows the Yjs content when an older state is installed with other plugins', () => {
    const { view, remote } = setup()
    const olderState = view.state
    view.dispatch(view.state.tr.insertText('edited ', 1))

    view.updateState(olderState.reconfigure({ plugins: [...olderState.plugins, new Plugin({})] }))

    expect(view.state.doc.textContent).toContain('edited block 0')

    view.dispatch(view.state.tr.insertText('local ', view.state.doc.content.size - 1))
    expect(remote.getXmlFragment('prosemirror').toString()).toContain('edited block 0')
  })

  it('releases the Yjs document after the view is destroyed', async () => {
    const { view } = setup()
    const yDoc = documents[0]
    const listenerCount = () => yDoc._observers.get('afterTransaction')?.size ?? 0
    const { state } = view
    const nodesBefore = topLevelNodes(view)
    const countWithView = listenerCount()

    view.destroy()
    await Promise.resolve()

    expect(listenerCount()).toBeLessThan(countWithView)

    const newView = new EditorView(null, { state })
    views.push(newView)
    expect(topLevelNodes(newView)[0]).not.toBe(nodesBefore[0])
  })
})
