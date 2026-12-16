import type { Node } from 'prosemirror-model'
import { it } from 'vite-plus/test'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

const strong = schema.mark('strong')
const em = schema.mark('em')
const code = schema.mark('code')
const link = schema.mark('link', { href: '/page' })
const firstComment = schema.mark('comment', { id: 'one' })
const secondComment = schema.mark('comment', { id: 'two' })
const text = schema.text.bind(schema)
const paragraph = (...runs: Node[]) =>
  schema.node('doc', null, schema.node('paragraph', null, runs))

it.each([
  { name: 'same range', boldEnd: 5, italicStart: 1, expected: [text('abcd', [strong, em])] },
  {
    name: 'overlapping ranges',
    boldEnd: 4,
    italicStart: 2,
    expected: [text('a', [strong]), text('bc', [strong, em]), text('d', [em])],
  },
  {
    name: 'adjacent ranges',
    boldEnd: 4,
    italicStart: 4,
    expected: [text('abc', [strong]), text('d', [em])],
  },
])('combines bold and italic on $name', ({ boldEnd, italicStart, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd')
  alice.dispatch(alice.state.tr.addMark(1, boldEnd, strong))
  bob.dispatch(bob.state.tr.addMark(italicStart, 5, em))
  sync()
  expectDocument(paragraph(...expected))
})

it('applies identical marks once', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc')
  alice.dispatch(alice.state.tr.addMark(1, 4, strong))
  bob.dispatch(bob.state.tr.addMark(1, 4, strong))
  sync()
  expectDocument(paragraph(text('abc', [strong])))
})

it('keeps new formatting when another writer removes an existing mark', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration(paragraph(text('abc', [strong])))
  alice.dispatch(alice.state.tr.removeMark(1, 4, strong))
  bob.dispatch(bob.state.tr.addMark(1, 4, em))
  sync()
  expectDocument(paragraph(text('abc', [em])))
})

it.each([
  { from: 2, to: 4, expected: [text('ad')] },
  { from: 1, to: 3, expected: [text('c', [strong]), text('d')] },
  { from: 3, to: 5, expected: [text('a'), text('b', [strong])] },
])('formats only surviving text after deleting [$from, $to)', ({ from, to, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd')
  alice.dispatch(alice.state.tr.addMark(2, 4, strong))
  bob.dispatch(bob.state.tr.delete(from, to))
  sync()
  expectDocument(paragraph(...expected))
})

it.each([
  { firstId: 1, position: 1, expected: [text('Xa'), text('bc', [strong]), text('d')] },
  { firstId: 1, position: 2, expected: [text('a'), text('Xbc', [strong]), text('d')] },
  { firstId: 2, position: 4, expected: [text('a'), text('bcX', [strong]), text('d')] },
  { firstId: 2, position: 2, expected: [text('aX'), text('bc', [strong]), text('d')] },
  { firstId: 1, position: 3, expected: [text('a'), text('bXc', [strong]), text('d')] },
  { firstId: 1, position: 4, expected: [text('a'), text('bc', [strong]), text('Xd')] },
  { firstId: 1, position: 5, expected: [text('a'), text('bc', [strong]), text('dX')] },
])(
  'resolves an insertion at $position against bold on "bc" by client $firstId',
  ({ firstId, position, expected }) => {
    const { alice, bob, sync, expectDocument } = createCollaboration('abcd', firstId)
    alice.dispatch(alice.state.tr.addMark(2, 4, strong))
    bob.dispatch(bob.state.tr.insertText('X', position))
    sync()
    expectDocument(paragraph(...expected))
  },
)

it.each([
  { mark: strong, name: 'bold', expected: [text('abX', [strong]), text('cd', [code])] },
  { mark: link, name: 'link', expected: [text('ab', [link]), text('X'), text('cd', [code])] },
])('respects the end of a $name while a peer formats adjacent text', ({ mark, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration(
    paragraph(text('ab', [mark]), text('cd')),
  )
  alice.dispatch(alice.state.tr.insertText('X', 3))
  bob.dispatch(bob.state.tr.addMark(3, 5, code))
  sync()
  expectDocument(paragraph(...expected))
})

it('converges on one link target when both writers change the URL', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration(paragraph(text('abc', [link])))
  const next = schema.mark('link', { href: '/bob' })
  alice.dispatch(alice.state.tr.addMark(1, 4, schema.mark('link', { href: '/alice' })))
  bob.dispatch(bob.state.tr.addMark(1, 4, next))
  sync()
  expectDocument(paragraph(text('abc', [next])))
})

it('keeps both comment IDs on the overlap', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd')
  alice.dispatch(alice.state.tr.addMark(1, 4, firstComment))
  bob.dispatch(bob.state.tr.addMark(2, 5, secondComment))
  sync()
  expectDocument(
    paragraph(
      text('a', [firstComment]),
      text('bc', [firstComment, secondComment]),
      text('d', [secondComment]),
    ),
  )
})

it('removes one comment while another writer extends the other', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration(
    paragraph(text('ab', [firstComment, secondComment]), text('c')),
  )
  alice.dispatch(alice.state.tr.removeMark(1, 3, firstComment))
  bob.dispatch(bob.state.tr.addMark(3, 4, secondComment))
  sync()
  expectDocument(paragraph(text('abc', [secondComment])))
})
