import { TextSelection } from 'prosemirror-state'
import { it } from 'vite-plus/test'
import { createCollaboration } from '../utils/createCollaboration.js'

it.each([
  { first: [1, 3], second: [5, 7], expected: 'XcdY' },
  { first: [2, 4], second: [2, 4], expected: 'aXYdef' },
  { first: [2, 4], second: [3, 5], expected: 'aXYef' },
  { first: [2, 5], second: [3, 3], expected: 'aYXef' },
  { first: [1, 7], second: [1, 7], expected: 'XY' },
])('keeps both replacements at $first and $second in "abcdef"', ({ first, second, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.insertText('X', first[0], first[1]))
  bob.dispatch(bob.state.tr.insertText('Y', second[0], second[1]))
  sync()
  expectDocument(expected)
})

it('keeps typing over a selection when the other writer deletes it', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 2, 4)))
  alice.dispatch(alice.state.tr.insertText('X'))
  bob.dispatch(bob.state.tr.delete(2, 4))
  sync()
  expectDocument('aXdef')
})

it('keeps a pasted replacement and a concurrent multi-step replacement', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef', 2)
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 2, 4)))
  alice.pasteText('XX')
  bob.dispatch(bob.state.tr.delete(2, 4).insertText('YY', 2))
  sync()
  expectDocument('aYYXXdef')
})
