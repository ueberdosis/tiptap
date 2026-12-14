import { expect, it } from 'vite-plus/test'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

it.each([
  { initial: '', from: 1, to: 1, text: 'Hello', expected: 'Hello' },
  { initial: 'abc', from: 1, to: 1, text: 'X', expected: 'Xabc' },
  { initial: 'abc', from: 2, to: 2, text: 'X', expected: 'aXbc' },
  { initial: 'abc', from: 4, to: 4, text: 'X', expected: 'abcX' },
  { initial: 'abc', from: 1, to: 2, text: '', expected: 'bc' },
  { initial: 'abc', from: 2, to: 3, text: '', expected: 'ac' },
  { initial: 'abc', from: 3, to: 4, text: '', expected: 'ab' },
  { initial: 'abcdef', from: 2, to: 5, text: '', expected: 'aef' },
  { initial: 'abcdef', from: 2, to: 5, text: 'X', expected: 'aXef' },
  { initial: 'abc', from: 1, to: 4, text: 'XYZ', expected: 'XYZ' },
  { initial: 'ab', from: 2, to: 2, text: '  ', expected: 'a  b' },
  { initial: 'ab', from: 2, to: 2, text: '🌍', expected: 'a🌍b' },
  { initial: 'a🌍b', from: 2, to: 4, text: '', expected: 'ab' },
  { initial: 'café', from: 4, to: 5, text: 'e\u0301', expected: 'cafe\u0301' },
])('replaces [$from, $to) in "$initial" with "$text"', ({ initial, from, to, text, expected }) => {
  const { alice, sync, expectDocument } = createCollaboration(initial)
  alice.dispatch(alice.state.tr.insertText(text, from, to))
  sync()
  expectDocument(expected)
})

it('allows the other writer to type after all text is deleted', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc')
  alice.dispatch(alice.state.tr.delete(1, 4))
  sync()
  expectDocument('')
  bob.dispatch(bob.state.tr.insertText('New'))
  sync()
  expectDocument('New')
})

it('pastes lines as separate paragraphs', () => {
  const { alice, sync, expectDocument } = createCollaboration('')
  expect(alice.pasteText('Hello\nWorld')).toBe(true)
  sync()
  expectDocument('Hello\nWorld')
})

it('preserves bold text and a hard break when editing inside the mark', () => {
  const content = (text: string) =>
    schema.node('doc', null, [
      schema.node('paragraph', null, [
        schema.text(text, [schema.mark('strong')]),
        schema.node('hard_break'),
        schema.text('plain'),
      ]),
    ])
  const { alice, sync, expectDocument } = createCollaboration(content('abc'))
  alice.dispatch(alice.state.tr.insertText('X', 2))
  sync()
  expectDocument(content('aXbc'))
})
