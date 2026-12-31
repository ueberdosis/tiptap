import { TextSelection } from 'prosemirror-state'
import { it } from 'vite-plus/test'
import { createCollaboration } from '../utils/createCollaboration.js'

it.each([
  { first: [1, 2], second: [6, 7], expected: 'bcde' },
  { first: [2, 3], second: [2, 3], expected: 'acdef' },
  { first: [2, 4], second: [2, 4], expected: 'adef' },
  { first: [2, 4], second: [3, 5], expected: 'aef' },
  { first: [2, 5], second: [3, 4], expected: 'aef' },
  { first: [2, 4], second: [4, 6], expected: 'af' },
  { first: [1, 4], second: [4, 7], expected: '' },
  { first: [1, 7], second: [1, 7], expected: '' },
])('deletes only the union of $first and $second in "abcdef"', ({ first, second, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.delete(first[0], first[1]))
  bob.dispatch(bob.state.tr.delete(second[0], second[1]))
  sync()
  expectDocument(expected)
})

it('keeps deletions in different paragraphs', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc\ndef')
  alice.dispatch(alice.state.tr.delete(2, 3))
  bob.dispatch(bob.state.tr.delete(7, 8))
  sync()
  expectDocument('ac\ndf')
})

it.each([
  { position: 1, expected: 'Xabef' },
  { position: 2, expected: 'aXbef' },
  { position: 3, expected: 'abXef' },
  { position: 4, expected: 'abXef' },
  { position: 5, expected: 'abXef' },
  { position: 6, expected: 'abeXf' },
  { position: 7, expected: 'abefX' },
])('keeps text inserted at $position while deleting "cd"', ({ position, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.insertText('X', position))
  bob.dispatch(bob.state.tr.delete(3, 5))
  sync()
  expectDocument(expected)
})

it('keeps new text when the other writer deletes all original text', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.insertText('XYZ', 4))
  bob.dispatch(bob.state.tr.delete(1, 7))
  sync()
  expectDocument('XYZ')
})

it('keeps text pasted inside a concurrently deleted range', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcdef')
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 3)))
  alice.pasteText('XYZ')
  bob.dispatch(bob.state.tr.delete(2, 5))
  sync()
  expectDocument('aXYZef')
})

it('continues typing while the other writer repeatedly deletes earlier text', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc')
  alice.dispatch(alice.state.tr.setSelection(TextSelection.atEnd(alice.state.doc)))
  for (const [letter, expected] of [
    ['X', 'bcX'],
    ['Y', 'cXY'],
    ['Z', 'XYZ'],
  ]) {
    alice.dispatch(alice.state.tr.insertText(letter))
    bob.dispatch(bob.state.tr.delete(1, 2))
    sync()
    expectDocument(expected)
  }
})
