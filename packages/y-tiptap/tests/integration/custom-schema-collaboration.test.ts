import type { Node } from 'prosemirror-model'
import { Schema } from 'prosemirror-model'
import { marks, nodes } from 'prosemirror-schema-basic'
import { TextSelection } from 'prosemirror-state'
import { expect, it } from 'vite-plus/test'
import { undo, yUndoPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'

const collaborationSchema = new Schema({
  nodes: {
    ...nodes,
    callout: {
      group: 'block',
      content: 'paragraph+',
      attrs: {
        id: { default: null },
        tone: { default: 'info' },
      },
      toDOM: node => ['aside', { 'data-id': node.attrs.id, 'data-tone': node.attrs.tone }, 0],
    },
    mention: {
      inline: true,
      group: 'inline',
      atom: true,
      marks: '',
      attrs: {
        id: { default: null },
        label: { default: '' },
      },
      toDOM: node => ['span', { 'data-mention-id': node.attrs.id }, node.attrs.label],
    },
  },
  marks: {
    ...marks,
    comment: {
      attrs: { id: { default: null } },
      excludes: '',
      toDOM: mark => ['comment', { 'comment-id': mark.attrs.id }],
    },
  },
})

const paragraph = (...content: Node[]) =>
  collaborationSchema.node('paragraph', null, content.length ? content : undefined)
const text = collaborationSchema.text.bind(collaborationSchema)
const mention = (id: string, label: string) => collaborationSchema.node('mention', { id, label })
const doc = (...content: Node[]) => collaborationSchema.node('doc', null, content)

it('keeps a mention insertion and neighboring text', () => {
  const { alice, bob, sync, join, expectDocument } = createCollaboration(
    doc(paragraph(text('left right'))),
  )

  alice.dispatch(alice.state.tr.insert(6, mention('user-1', 'person')))
  // Alice's caret sits directly after the inserted mention.
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.tr.doc, 7)))
  bob.dispatch(bob.state.tr.insertText('B', 1))
  sync()

  const expected = doc(paragraph(text('Bleft '), mention('user-1', 'person'), text('right')))
  join()
  expectDocument(expected)
  expect(alice.state.selection.empty).toBe(true)
  expect(alice.state.selection.from).toBe(8)
})

it('merges concurrent changes to different attributes of one image', () => {
  const image = collaborationSchema.node('image', {
    src: '/original.png',
    alt: 'original',
    title: null,
  })
  const { alice, bob, sync, join, expectDocument } = createCollaboration(doc(paragraph(image)))

  alice.dispatch(
    alice.state.tr.setNodeMarkup(1, undefined, {
      ...alice.state.doc.nodeAt(1)!.attrs,
      alt: 'diagram',
    }),
  )
  bob.dispatch(
    bob.state.tr.setNodeMarkup(1, undefined, {
      ...bob.state.doc.nodeAt(1)!.attrs,
      src: '/updated.png',
    }),
  )
  sync()

  const expected = doc(
    paragraph(
      collaborationSchema.node('image', {
        src: '/updated.png',
        alt: 'diagram',
        title: null,
      }),
    ),
  )
  join()
  expectDocument(expected)
})

it.each([
  { firstId: 1, expectedAlt: 'bob' },
  { firstId: 2, expectedAlt: 'alice' },
])(
  'converges on one value when both clients update an image attribute ($firstId)',
  ({ firstId, expectedAlt }) => {
    const image = collaborationSchema.node('image', {
      src: '/image.png',
      alt: 'original',
      title: null,
    })
    const { alice, bob, sync, join, expectDocument } = createCollaboration(
      doc(paragraph(image)),
      firstId,
    )

    alice.dispatch(
      alice.state.tr.setNodeMarkup(1, undefined, {
        ...alice.state.doc.nodeAt(1)!.attrs,
        alt: 'alice',
      }),
    )
    bob.dispatch(
      bob.state.tr.setNodeMarkup(1, undefined, {
        ...bob.state.doc.nodeAt(1)!.attrs,
        alt: 'bob',
      }),
    )
    sync()

    const expected = doc(
      paragraph(
        collaborationSchema.node('image', {
          src: '/image.png',
          alt: expectedAlt,
          title: null,
        }),
      ),
    )
    join()
    expectDocument(expected)
  },
)

it('keeps a custom block id and tone while a peer edits its text', () => {
  const callout = collaborationSchema.node('callout', { id: 'block-1', tone: 'info' }, [
    paragraph(text('hello')),
  ])
  const { alice, bob, sync, join, expectDocument } = createCollaboration(doc(callout))

  alice.dispatch(
    alice.state.tr.setNodeMarkup(0, undefined, {
      ...alice.state.doc.nodeAt(0)!.attrs,
      tone: 'warning',
    }),
  )
  bob.dispatch(bob.state.tr.insertText('!', 7))
  sync()

  const expected = doc(
    collaborationSchema.node('callout', { id: 'block-1', tone: 'warning' }, [
      paragraph(text('hello!')),
    ]),
  )
  join()
  expectDocument(expected)
})

it('maps overlapping mark attributes around an inline atom across sync and undo', () => {
  const firstComment = collaborationSchema.mark('comment', { id: 'first' })
  const secondComment = collaborationSchema.mark('comment', { id: 'second' })
  const initial = doc(paragraph(text('ab'), mention('user-1', 'person'), text('cd')))
  const { alice, bob, sync, join, expectDocument } = createCollaboration(initial, 1, true)

  yUndoPluginKey.getState(alice.state)!.undoManager.stopCapturing()
  alice.dispatch(alice.state.tr.addMark(1, 4, firstComment))
  bob.dispatch(bob.state.tr.addMark(2, 6, secondComment))
  sync()

  expectDocument(
    doc(
      paragraph(
        text('a', [firstComment]),
        text('b', [firstComment, secondComment]),
        mention('user-1', 'person'),
        text('cd', [secondComment]),
      ),
    ),
  )

  undo(alice.state)
  sync()

  const expected = doc(
    paragraph(
      text('a'),
      text('b', [secondComment]),
      mention('user-1', 'person'),
      text('cd', [secondComment]),
    ),
  )
  join()
  expectDocument(expected)
})
