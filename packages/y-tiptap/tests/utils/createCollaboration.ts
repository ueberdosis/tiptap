import type { Node } from 'prosemirror-model'
import { expect, onTestFinished } from 'vite-plus/test'
import * as Y from 'yjs'
import { yDocToProsemirrorJSON } from '@tiptap/y-tiptap'
import { createTestView } from './createTestView.js'
import { syncDocuments } from './syncDocuments.js'
import { schema } from './testSchema.js'

const documentNode = (content: string | Node) => {
  if (typeof content !== 'string') return content

  const paragraphs = content
    .split('\n')
    .map(text => schema.node('paragraph', null, text ? schema.text(text) : []))
  return schema.node('doc', null, paragraphs)
}

export const createCollaboration = (initial: string | Node, firstId = 1, withUndo = false) => {
  const first = new Y.Doc()
  const second = new Y.Doc()
  // Yjs orders concurrent inserts at the same position by client ID.
  first.clientID = firstId
  second.clientID = firstId === 1 ? 2 : 1

  const initialDoc = documentNode(initial)
  const viewSchema = initialDoc.type.schema
  const clients = new Map<Y.Doc, ReturnType<typeof createTestView>>()
  const mount = (doc: Y.Doc) => {
    const view = createTestView(doc, viewSchema, withUndo)
    clients.set(doc, view)
    return view
  }
  const alice = mount(first)
  const bob = mount(second)
  const sync = () => syncDocuments(first, second)
  const join = () => {
    const doc = new Y.Doc()
    doc.clientID = clients.size + 1
    Y.applyUpdate(doc, Y.encodeStateAsUpdate(first))
    return { doc, view: mount(doc) }
  }
  onTestFinished(() => {
    for (const [doc, view] of clients) {
      view.destroy()
      doc.destroy()
    }
  })

  const expectDocument = (content: string | Node) => {
    const expected = documentNode(content).toJSON()
    for (const [doc, view] of clients) {
      view.state.doc.check()
      expect(view.state.doc.toJSON()).toEqual(expected)
      expect(viewSchema.nodeFromJSON(yDocToProsemirrorJSON(doc)).toJSON()).toEqual(expected)
    }
  }

  const setup = alice.state.tr.replaceWith(0, alice.state.doc.content.size, initialDoc.content)
  if (withUndo) setup.setMeta('addToHistory', false)
  alice.dispatch(setup)
  sync()
  return { alice, bob, first, second, join, sync, expectDocument }
}
