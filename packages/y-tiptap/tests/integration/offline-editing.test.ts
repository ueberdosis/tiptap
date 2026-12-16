import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { createCollaboration } from '../utils/createCollaboration.js'

it.each(['alice', 'bob'] as const)('reconnects %s first after several offline edits', writer => {
  const { alice, bob, first, second, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.insertText('A', 1))
  alice.dispatch(alice.state.tr.delete(3, 5))
  bob.dispatch(bob.state.tr.insertText('B', 7))
  bob.dispatch(bob.state.tr.insertText('X', 5, 6))
  expect(alice.state.doc.textContent).toBe('Aadef')
  expect(bob.state.doc.textContent).toBe('abcdXfB')

  const [sender, receiver] = writer === 'alice' ? [first, second] : [second, first]
  Y.applyUpdate(receiver, Y.encodeStateAsUpdate(sender, Y.encodeStateVector(receiver)))
  Y.applyUpdate(sender, Y.encodeStateAsUpdate(receiver, Y.encodeStateVector(sender)))
  expectDocument('AadXfB')

  bob.dispatch(bob.state.tr.insertText('!', 7))
  sync()
  expectDocument('AadXfB!')
})

it('preserves independent edits across repeated disconnects', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc')
  for (const [letter, expected] of [
    ['1', '1abc1'],
    ['2', '21abc12'],
    ['3', '321abc123'],
  ]) {
    alice.dispatch(alice.state.tr.insertText(letter, 1))
    bob.dispatch(bob.state.tr.insertText(letter, bob.state.doc.content.size - 1))
    sync()
    sync()
    expectDocument(expected)
  }
})

it('loads the merged offline edits when another writer joins', () => {
  const { alice, bob, first, join, sync, expectDocument } = createCollaboration('abc')
  alice.dispatch(alice.state.tr.insertText('!', 1))
  bob.dispatch(bob.state.tr.split(2))
  sync()
  const { view, doc } = join()
  expectDocument('!a\nbc')
  view.dispatch(view.state.tr.insertText('X', 1))
  Y.applyUpdate(first, Y.encodeStateAsUpdate(doc))
  sync()
  expectDocument('X!a\nbc')
})
