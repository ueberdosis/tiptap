import { expect, it, vi } from 'vite-plus/test'
import * as Y from 'yjs'
import { createCollaboration } from '../utils/createCollaboration.js'
import { createTestView } from '../utils/createTestView.js'

it.each([
  [0, 1, 2],
  [2, 1, 0],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
])('applies incremental updates in order %i, %i, %i', (a, b, c) => {
  const { alice, first, second, expectDocument } = createCollaboration('ab')
  const updates: Uint8Array[] = []
  first.on('update', update => updates.push(update))
  alice.dispatch(alice.state.tr.insertText('X', 2))
  alice.dispatch(alice.state.tr.insertText('Y', 3))
  alice.dispatch(alice.state.tr.delete(2, 3))

  for (const index of [a, b, c]) {
    Y.applyUpdate(second, updates[index])
  }
  expectDocument('aYb')
})

it('applies a pending insertion when its missing dependency arrives', () => {
  const { alice, bob, first, second, expectDocument } = createCollaboration('ab')
  alice.dispatch(alice.state.tr.insertText('X', 2))
  const earlier = Y.encodeStateAsUpdate(first, Y.encodeStateVector(second))
  const afterX = Y.encodeStateVector(first)
  alice.dispatch(alice.state.tr.insertText('Y', 3))
  Y.applyUpdate(second, Y.encodeStateAsUpdate(first, afterX))
  expect(bob.state.doc.textContent).toBe('ab')
  Y.applyUpdate(second, earlier)
  expectDocument('aXYb')
})

it.each(['full', 'incremental', 'merged'] as const)(
  'replays a %s update without extra writes',
  mode => {
    const { alice, first, second, expectDocument } = createCollaboration('abc')
    const updates: Uint8Array[] = []
    first.on('update', update => updates.push(update))
    alice.dispatch(alice.state.tr.insertText('X', 2))
    alice.dispatch(alice.state.tr.delete(3, 4))
    const payloads = {
      full: Y.encodeStateAsUpdate(first),
      incremental: Y.encodeStateAsUpdate(first, Y.encodeStateVector(second)),
      merged: Y.mergeUpdates(updates),
    }
    const receive = vi.fn()
    second.on('update', receive)
    for (let replay = 0; replay < 5; replay++) {
      Y.applyUpdate(second, payloads[mode])
      expectDocument('aXc')
    }
    expect(receive).toHaveBeenCalledTimes(1)
  },
)

it('emits no updates when both documents are current', () => {
  const { first, second, sync, expectDocument } = createCollaboration('abc')
  const write = vi.fn()
  first.on('update', write)
  second.on('update', write)
  sync()
  expect(write).not.toHaveBeenCalled()
  expectDocument('abc')
})

it('keeps content in another shared fragment separate', () => {
  const { alice, first, second, sync, expectDocument } = createCollaboration('body')
  first.getXmlFragment('title').insert(0, [new Y.XmlText('title')])
  alice.dispatch(alice.state.tr.insertText('!', 5))
  sync()
  expectDocument('body!')
  expect(second.getXmlFragment('title').toString()).toBe('title')
})

it('reopens the shared document after the editor is destroyed', () => {
  const { alice, bob, second, sync } = createCollaboration('abc')
  bob.destroy()
  alice.dispatch(alice.state.tr.insertText('X', 2))
  sync()
  const reopened = createTestView(second)
  try {
    expect(reopened.state.doc.eq(alice.state.doc)).toBe(true)
    reopened.dispatch(reopened.state.tr.insertText('!', 5))
    sync()
    expect(alice.state.doc.textContent).toBe('aXbc!')
  } finally {
    reopened.destroy()
  }
})
