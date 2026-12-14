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

export const createCollaboration = (initial: string | Node, firstId = 1) => {
  const first = new Y.Doc()
  const second = new Y.Doc()
  // Yjs orders concurrent inserts at the same position by client ID.
  first.clientID = firstId
  second.clientID = firstId === 1 ? 2 : 1
  const sync = () => syncDocuments(first, second)

  const alice = createTestView(first)
  const bob = createTestView(second)
  onTestFinished(() => {
    alice.destroy()
    bob.destroy()
    first.destroy()
    second.destroy()
  })

  const expectDocument = (content: string | Node) => {
    const expected = documentNode(content).toJSON()
    for (const [view, doc] of [
      [alice, first],
      [bob, second],
    ] as const) {
      view.state.doc.check()
      expect(view.state.doc.toJSON()).toEqual(expected)
      expect(schema.nodeFromJSON(yDocToProsemirrorJSON(doc)).toJSON()).toEqual(expected)
    }
  }

  alice.dispatch(
    alice.state.tr.replaceWith(0, alice.state.doc.content.size, documentNode(initial).content),
  )
  sync()
  return { alice, bob, sync, expectDocument }
}
