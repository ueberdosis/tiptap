import { TextSelection } from 'prosemirror-state'
import { it } from 'vite-plus/test'
import { createCollaboration } from '../utils/createCollaboration.js'

it.each([
  { initial: 'abc', left: 1, right: 4, expected: 'XabcY' },
  { initial: 'abcd', left: 2, right: 4, expected: 'aXbcYd' },
  { initial: 'abc\ndef', left: 2, right: 7, expected: 'aXbc\ndYef' },
  { initial: '🌍', left: 1, right: 3, expected: 'X🌍Y' },
])('keeps insertions at $left and $right in "$initial"', ({ initial, left, right, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)
  alice.dispatch(alice.state.tr.insertText('X', left))
  bob.dispatch(bob.state.tr.insertText('Y', right))
  sync()
  expectDocument(expected)
})

it.each([
  { firstId: 1, expected: 'aHelloWorldbc' },
  { firstId: 2, expected: 'aWorldHellobc' },
])(
  'keeps both words at the same position with Alice as client $firstId',
  ({ firstId, expected }) => {
    const { alice, bob, sync, expectDocument } = createCollaboration('abc', firstId)
    alice.dispatch(alice.state.tr.insertText('Hello', 2))
    bob.dispatch(bob.state.tr.insertText('World', 2))
    sync()
    expectDocument(expected)
    sync()
    expectDocument(expected)
  },
)

it('keeps two identical insertions at the same position', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc')
  alice.dispatch(alice.state.tr.insertText('X', 2))
  bob.dispatch(bob.state.tr.insertText('X', 2))
  sync()
  expectDocument('aXXbc')
})

it('lets both writers continue their own word after each sync', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab')
  for (const view of [alice, bob]) {
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 2)))
  }
  for (const [left, right, expected] of [
    ['c', 'd', 'acdb'],
    ['a', 'o', 'acadob'],
    ['t', 'g', 'acatdogb'],
  ]) {
    alice.dispatch(alice.state.tr.insertText(left))
    bob.dispatch(bob.state.tr.insertText(right))
    sync()
    expectDocument(expected)
  }
})
