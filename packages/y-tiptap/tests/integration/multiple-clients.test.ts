import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { createCollaboration } from '../utils/createCollaboration.js'
import { syncDocuments } from '../utils/syncDocuments.js'
import { schema } from '../utils/testSchema.js'

const threeWriters = (initial: string) => {
  const { alice, bob, first, second, join, expectDocument } = createCollaboration(initial)
  const { doc: third, view: carol } = join()
  const deliver = () => {
    const updates = [first, second, third].map(doc => Y.encodeStateAsUpdate(doc))
    Y.applyUpdate(first, updates[1])
    Y.applyUpdate(first, updates[2])
    Y.applyUpdate(second, updates[2])
    Y.applyUpdate(second, updates[0])
    Y.applyUpdate(third, updates[0])
    Y.applyUpdate(third, updates[1])
  }
  return { alice, bob, carol, deliver, expectDocument }
}

it('orders three insertions at the same position consistently across delivery orders', () => {
  const { alice, bob, carol, deliver, expectDocument } = threeWriters('ab')
  alice.dispatch(alice.state.tr.insertText('AA', 2))
  bob.dispatch(bob.state.tr.insertText('BB', 2))
  carol.dispatch(carol.state.tr.insertText('CC', 2))
  deliver()
  expectDocument('aAABBCCb')
})

it('combines three overlapping deletions', () => {
  const { alice, bob, carol, deliver, expectDocument } = threeWriters('abcdefg')
  alice.dispatch(alice.state.tr.delete(2, 4))
  bob.dispatch(bob.state.tr.delete(3, 6))
  carol.dispatch(carol.state.tr.delete(5, 7))
  deliver()
  expectDocument('ag')
})

it('keeps edits from writers in three different paragraphs', () => {
  const { alice, bob, carol, deliver, expectDocument } = threeWriters('ab\ncd\nef')
  alice.dispatch(alice.state.tr.insertText('A', 2))
  bob.dispatch(bob.state.tr.delete(5, 6))
  carol.dispatch(carol.state.tr.insertText('C', 9, 11))
  deliver()
  expectDocument('aAb\nd\nC')
})

it('combines typing, deletion and formatting in one paragraph', () => {
  const { alice, bob, carol, deliver, expectDocument } = threeWriters('abcd')
  const bold = schema.mark('strong')
  alice.dispatch(alice.state.tr.insertText('X', 1))
  bob.dispatch(bob.state.tr.delete(2, 4))
  carol.dispatch(carol.state.tr.addMark(3, 5, bold))
  deliver()
  expectDocument(
    schema.node('doc', null, [
      schema.node('paragraph', null, [schema.text('Xa'), schema.text('d', [bold])]),
    ]),
  )
})

it('relays offline changes through a third client', () => {
  const { alice, bob, first, second, join, sync, expectDocument } = createCollaboration('ab')
  const { doc, view } = join()
  alice.dispatch(alice.state.tr.insertText('A', 1))
  bob.dispatch(bob.state.tr.insertText('B', 3))
  sync()
  view.dispatch(view.state.tr.insertText('C', 2))
  expect(view.state.doc.textContent).toBe('aCb')
  syncDocuments(second, doc)
  expect(alice.state.doc.textContent).toBe('AabB')
  Y.applyUpdate(first, Y.encodeStateAsUpdate(second))
  expectDocument('AaCbB')
})
