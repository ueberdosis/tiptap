import { EditorState, Plugin, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { expect, it, onTestFinished, vi } from 'vite-plus/test'
import * as Y from 'yjs'
import {
  setMeta,
  undo,
  ySyncPlugin,
  ySyncPluginKey,
  yUndoPlugin,
  yUndoPluginKey,
} from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { createTestView } from '../utils/createTestView.js'
import { schema } from '../utils/testSchema.js'

it('keeps selection changes local without creating history or shared writes', () => {
  const { alice, bob, first, sync, expectDocument } = createCollaboration('abc', 1, true)
  const update = vi.fn()
  first.on('update', update)
  const previous = bob.state.selection
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 4, 2)))
  sync()
  expect(update).not.toHaveBeenCalled()
  expect(bob.state.selection.eq(previous)).toBe(true)
  expect(yUndoPluginKey.getState(alice.state)!.undoManager.canUndo()).toBe(false)
  expectDocument('abc')
})

it('delivers an edit as one remote transaction without echoing it to the sender', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc')
  alice.dispatch(alice.state.tr.insertText('X', 1).insertText('Y', 5))
  const sender = vi.spyOn(alice, 'dispatch')
  const receiver = vi.spyOn(bob, 'dispatch')
  sync()
  sync()
  expectDocument('XabcY')
  expect(sender).not.toHaveBeenCalled()
  expect(receiver).toHaveBeenCalledTimes(1)
  expect(receiver.mock.calls[0][0].getMeta(ySyncPluginKey).isChangeOrigin).toBe(true)
})

it('keeps two views on the same document editable independently', () => {
  const { alice, first, sync, expectDocument } = createCollaboration('abc')
  const sibling = createTestView(first)
  try {
    alice.dispatch(alice.state.tr.insertText('X', 2))
    expect(sibling.state.doc.eq(alice.state.doc)).toBe(true)
    sibling.dispatch(sibling.state.tr.insertText('Y', 4))
    expect(alice.state.doc.eq(sibling.state.doc)).toBe(true)
  } finally {
    sibling.destroy()
  }
  alice.dispatch(alice.state.tr.insertText('!', 6))
  sync()
  expectDocument('aXbYc!')
})

it('only notifies mounted views after other views are destroyed', () => {
  const { alice, second, sync, expectDocument } = createCollaboration('abc')
  const detached = [createTestView(second), createTestView(second)]
  for (const view of detached) {
    view.destroy()
    vi.spyOn(view, 'dispatch')
  }
  const active = createTestView(second)
  try {
    const dispatch = vi.spyOn(active, 'dispatch')
    alice.dispatch(alice.state.tr.insertText('X', 2))
    sync()
    expectDocument('aXbc')
    expect(active.state.doc.eq(alice.state.doc)).toBe(true)
    expect(dispatch).toHaveBeenCalledTimes(1)
    for (const view of detached) expect(view.dispatch).not.toHaveBeenCalled()
  } finally {
    active.destroy()
  }
})

it('stops capturing edits in a destroyed view history', () => {
  const { alice, first } = createCollaboration('abc')
  const sibling = createTestView(first, schema, true)
  const manager = yUndoPluginKey.getState(sibling.state)!.undoManager
  sibling.destroy()
  alice.dispatch(alice.state.tr.insertText('!', 4))
  expect(manager.canUndo()).toBe(false)
})

it('batches metadata per editor and key and discards updates for destroyed views', () => {
  vi.useFakeTimers()
  onTestFinished(() => {
    vi.useRealTimers()
  })
  const { alice, bob } = createCollaboration('abc')
  const receive = vi.spyOn(alice, 'dispatch')
  const detached = vi.spyOn(bob, 'dispatch')
  setMeta(alice, 'one', 1)
  setMeta(bob, 'one', 2)
  setMeta(alice, 'one', 3)
  setMeta(alice, 'two', 4)
  bob.destroy()
  vi.runOnlyPendingTimers()
  expect(detached).not.toHaveBeenCalled()
  expect(receive).toHaveBeenCalledTimes(2)
  expect(receive.mock.calls[0][0].getMeta('one')).toBe(3)
  expect(receive.mock.calls[1][0].getMeta('two')).toBe(4)
})

it('sends an edit and its appended transaction in a single update', () => {
  const { first, bob, sync, expectDocument } = createCollaboration('abc')
  const append = new Plugin({
    appendTransaction(transactions, _, state) {
      if (transactions.some(tr => tr.getMeta('punctuate')))
        return state.tr.insertText('!', state.doc.content.size - 1)
      return null
    },
  })
  const view = new EditorView(null, {
    state: EditorState.create({
      schema,
      plugins: [ySyncPlugin(first.getXmlFragment('prosemirror')), append],
    }),
  })
  try {
    const update = vi.fn()
    first.on('update', update)
    const receive = vi.spyOn(bob, 'dispatch')
    view.dispatch(view.state.tr.insertText('X', 2).setMeta('punctuate', true))
    sync()
    expect(update).toHaveBeenCalledTimes(1)
    expect(receive).toHaveBeenCalledTimes(1)
    expectDocument('aXbc!')
  } finally {
    view.destroy()
  }
})

it('only undoes external transactions with a configured origin', () => {
  const { first, sync, expectDocument } = createCollaboration('abc')
  const fragment = first.getXmlFragment('prosemirror')
  const view = new EditorView(null, {
    state: EditorState.create({
      schema,
      plugins: [ySyncPlugin(fragment), yUndoPlugin({ trackedOrigins: ['import'] })],
    }),
  })
  try {
    const paragraph = fragment.get(0) as Y.XmlElement
    const text = paragraph.get(0) as Y.XmlText
    first.transact(() => text.insert(0, 'X'), 'import')
    first.transact(() => text.insert(4, 'Y'), 'external')
    sync()
    expectDocument('XabcY')
    undo(view.state)
    sync()
    expectDocument('abcY')
  } finally {
    view.destroy()
  }
})
