import { AllSelection, NodeSelection, TextSelection } from 'prosemirror-state'
import { expect, it } from 'vite-plus/test'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

it.each([
  { name: 'insertion before', from: 2, to: 2, text: 'X', cursor: 5, expected: 'aXbc!def' },
  { name: 'insertion at', from: 4, to: 4, text: 'X', cursor: 4, expected: 'abc!Xdef' },
  { name: 'insertion after', from: 6, to: 6, text: 'X', cursor: 4, expected: 'abc!deXf' },
  { name: 'deletion before', from: 1, to: 3, text: '', cursor: 2, expected: 'c!def' },
  { name: 'deletion across', from: 2, to: 6, text: '', cursor: 2, expected: 'a!f' },
  { name: 'deletion after', from: 5, to: 7, text: '', cursor: 4, expected: 'abc!d' },
  { name: 'deletion of all text around', from: 1, to: 7, text: '', cursor: 1, expected: '!' },
])('continues typing after a remote $name the caret', ({ from, to, text, cursor, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 4)))
  bob.dispatch(bob.state.tr.insertText(text, from, to))
  sync()
  expect(alice.state.selection.eq(TextSelection.create(alice.state.doc, cursor))).toBe(true)
  alice.dispatch(alice.state.tr.insertText('!'))
  sync()
  expectDocument(expected)
})

it.each([
  { from: 4, to: 4, text: 'X', start: 2, end: 7, expected: 'a!f' },
  { from: 1, to: 4, text: '', start: 1, end: 3, expected: '!f' },
  { from: 4, to: 7, text: '', start: 2, end: 4, expected: 'a!' },
  { from: 2, to: 6, text: '', start: 2, end: 2, expected: 'a!f' },
])(
  'maps a backward selection across a remote edit at [$from, $to)',
  ({ from, to, text, start, end, expected }) => {
    const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
    alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 6, 2)))
    bob.dispatch(bob.state.tr.insertText(text, from, to))
    sync()
    expect(alice.state.selection.eq(TextSelection.create(alice.state.doc, end, start))).toBe(true)
    alice.dispatch(alice.state.tr.insertText('!'))
    sync()
    expectDocument(expected)
  },
)

it('keeps the entire document selected when a paragraph arrives', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc')
  alice.dispatch(alice.state.tr.setSelection(new AllSelection(alice.state.doc)))
  bob.dispatch(bob.state.tr.split(2))
  sync()
  expect(alice.state.selection).toBeInstanceOf(AllSelection)
  alice.dispatch(alice.state.tr.insertText('new'))
  sync()
  expectDocument('new')
})

it('keeps a selected image when preceding text grows', () => {
  const image = schema.node('image', { src: 'example.png' })
  const paragraph = schema.node('paragraph', null, [schema.text('ab'), image])
  const { alice, bob, sync, expectDocument } = createCollaboration(
    schema.node('doc', null, paragraph),
  )
  alice.dispatch(alice.state.tr.setSelection(NodeSelection.create(alice.state.doc, 3)))
  bob.dispatch(bob.state.tr.insertText('X', 2))
  sync()
  expect(alice.state.selection.eq(NodeSelection.create(alice.state.doc, 4))).toBe(true)
  alice.dispatch(alice.state.tr.insertText('!'))
  sync()
  expectDocument('aXb!')
})

it('can type after the selected block disappears', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc\ndef')
  alice.dispatch(alice.state.tr.setSelection(NodeSelection.create(alice.state.doc, 5)))
  bob.dispatch(bob.state.tr.delete(5, 10))
  sync()
  expect(alice.state.selection.eq(TextSelection.atEnd(alice.state.doc))).toBe(true)
  alice.dispatch(alice.state.tr.insertText('!'))
  sync()
  expectDocument('abc!')
})
