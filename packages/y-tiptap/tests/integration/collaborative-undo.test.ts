import type { EditorView } from 'prosemirror-view'
import { TextSelection } from 'prosemirror-state'
import { expect, it } from 'vite-plus/test'
import { redo, undo, yUndoPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { syncDocuments } from '../utils/syncDocuments.js'
import { schema } from '../utils/testSchema.js'

const history = (view: EditorView) => yUndoPluginKey.getState(view.state)!.undoManager

it.each([
  { position: 1, merged: 'YaXb', remaining: 'Yab' },
  { position: 2, merged: 'aXYb', remaining: 'aYb' },
  { position: 3, merged: 'aXbY', remaining: 'abY' },
])(
  'undoes only local typing across a concurrent insertion at $position',
  ({ position, merged, remaining }) => {
    const { alice, bob, sync, expectDocument } = createCollaboration('ab', 1, true)
    alice.dispatch(alice.state.tr.insertText('X', 2))
    bob.dispatch(bob.state.tr.insertText('Y', position))
    sync()
    expectDocument(merged)
    for (let cycle = 0; cycle < 2; cycle++) {
      undo(alice.state)
      sync()
      expectDocument(remaining)
      redo(alice.state)
      sync()
      expectDocument(merged)
    }
    undo(bob.state)
    sync()
    expectDocument('aXb')
  },
)

it('does not add remote edits to local history', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab', 1, true)
  alice.dispatch(alice.state.tr.insertText('X', 2))
  sync()
  expect(history(bob).canUndo()).toBe(false)
  undo(bob.state)
  sync()
  expectDocument('aXb')
})

it('preserves remote typing inside a locally deleted range on undo and redo', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd', 1, true)
  alice.dispatch(alice.state.tr.delete(2, 4))
  bob.dispatch(bob.state.tr.insertText('X', 3))
  sync()
  expectDocument('aXd')
  undo(alice.state)
  sync()
  expectDocument('abXcd')
  redo(alice.state)
  sync()
  expectDocument('aXd')
})

it('restores text when one writer undoes a shared deletion', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc', 1, true)
  alice.dispatch(alice.state.tr.delete(2, 3))
  bob.dispatch(bob.state.tr.delete(2, 3))
  sync()
  expectDocument('ac')
  undo(alice.state)
  sync()
  expectDocument('abc')
})

it('keeps remote typing when undoing local formatting', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab', 1, true)
  alice.dispatch(alice.state.tr.addMark(1, 3, schema.mark('strong')))
  bob.dispatch(bob.state.tr.insertText('X', 2))
  sync()
  const bold = schema.text('aXb', [schema.mark('strong')])
  expectDocument(schema.node('doc', null, schema.node('paragraph', null, bold)))
  undo(alice.state)
  sync()
  expectDocument('aXb')
})

it('preserves remote typing when undoing a split', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc', 1, true)
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.insertText('X', 2))
  sync()
  expectDocument('aXb\nc')
  undo(alice.state)
  sync()
  expectDocument('aXbc')
  redo(alice.state)
  sync()
  expectDocument('aXb\nc')
})

it('can redo local typing after another writer edits', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab', 1, true)
  alice.dispatch(alice.state.tr.insertText('X', 2))
  sync()
  undo(alice.state)
  sync()
  expectDocument('ab')
  bob.dispatch(bob.state.tr.insertText('Y', 1))
  sync()
  expect(history(alice).canRedo()).toBe(true)
  redo(alice.state)
  sync()
  expectDocument('YaXb')
})

it('syncs changes excluded from history without undoing them', () => {
  const { alice, sync, expectDocument } = createCollaboration('ab', 1, true)
  alice.dispatch(alice.state.tr.insertText('X', 2))
  alice.dispatch(alice.state.tr.insertText('Y', 1).setMeta('addToHistory', false))
  sync()
  expectDocument('YaXb')
  undo(alice.state)
  sync()
  expectDocument('Yab')
  expect(history(alice).canUndo()).toBe(false)
})

it('undoes separate capture groups after reconnecting', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab', 1, true)
  alice.dispatch(alice.state.tr.insertText('X', 2))
  history(alice).stopCapturing()
  alice.dispatch(alice.state.tr.insertText('Y', 3))
  bob.dispatch(bob.state.tr.insertText('Z', 1))
  sync()
  undo(alice.state)
  sync()
  expectDocument('ZaXb')
  undo(alice.state)
  sync()
  expectDocument('Zab')
})

it.each([
  [2, 4],
  [4, 2],
])('restores a selection from %i to %i shifted by a remote edit', (anchor, head) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd', 1, true)
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, anchor, head)))
  alice.dispatch(alice.state.tr.insertText('X'))
  bob.dispatch(bob.state.tr.insertText('Y', 1))
  sync()
  undo(alice.state)
  sync()
  expectDocument('Yabcd')
  expect(
    alice.state.selection.eq(TextSelection.create(alice.state.doc, anchor + 1, head + 1)),
  ).toBe(true)
  redo(alice.state)
  sync()
  expectDocument('YaXd')
  expect(alice.state.selection.eq(TextSelection.create(alice.state.doc, 4))).toBe(true)
})

it('keeps separate undo histories for three writers', () => {
  const { alice, bob, first, join, sync, expectDocument } = createCollaboration('ab', 1, true)
  const { view: carol, doc } = join()
  const syncAll = () => {
    sync()
    syncDocuments(first, doc)
    sync()
  }
  alice.dispatch(alice.state.tr.insertText('X', 1))
  bob.dispatch(bob.state.tr.insertText('Y', 2))
  carol.dispatch(carol.state.tr.insertText('Z', 3))
  syncAll()
  expectDocument('XaYbZ')
  for (const [view, expected] of [
    [bob, 'XabZ'],
    [carol, 'Xab'],
    [alice, 'ab'],
  ] as const) {
    undo(view.state)
    syncAll()
    expectDocument(expected)
  }
})

it('replaces native undo and redo with undo and redo of local typing', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab', 1, true)
  const runNativeHistory = (inputType: 'historyUndo' | 'historyRedo') => {
    const event = new InputEvent('beforeinput', { inputType, bubbles: true, cancelable: true })
    alice.dom.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    sync()
  }
  alice.dispatch(alice.state.tr.insertText('X', 2))
  sync()
  bob.dispatch(bob.state.tr.insertText('Y', 4))
  sync()
  expectDocument('aXbY')
  runNativeHistory('historyUndo')
  expectDocument('abY')
  runNativeHistory('historyRedo')
  expectDocument('aXbY')
})
