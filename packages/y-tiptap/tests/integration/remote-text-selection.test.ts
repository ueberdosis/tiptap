import type { Node } from 'prosemirror-model'
import type { EditorView } from 'prosemirror-view'
import { expect, it } from 'vite-plus/test'
import { TextSelection } from 'prosemirror-state'
import * as Y from 'yjs'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

const paragraph = (text: string) => schema.node('paragraph', null, schema.text(text))
const quote = (...content: Node[]) => schema.node('blockquote', null, content)
const documentOf = (...content: Node[]) => schema.node('doc', null, content)

const select = (view: EditorView, anchor: number, head = anchor) =>
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, anchor, head)))

const type = (view: EditorView, text: string) => view.dispatch(view.state.tr.insertText(text))

it.each([
  { name: 'a paragraph', content: documentOf(paragraph('Hello '), paragraph('Other')), end: 7 },
  { name: 'a quote', content: documentOf(quote(paragraph('Hello '), paragraph('Other'))), end: 8 },
])('keeps each caret after its own letter when two peers type at the end of $name', test => {
  const { alice, bob, sync } = createCollaboration(test.content)
  select(alice, test.end)
  select(bob, test.end)

  type(alice, 'h')
  type(bob, 'h')
  sync()

  // Yjs puts the letter of the lower client ID first.
  expect(alice.state.selection.head).toBe(test.end + 1)
  expect(bob.state.selection.head).toBe(test.end + 2)

  type(bob, 'ello')
  expect(bob.state.selection.$head.parent.textContent).toBe('Hello hhello')
})

it('keeps the last own letter in a backward selection when a peer typed the same letter', () => {
  const { alice, bob, sync } = createCollaboration('Hello ')
  select(alice, 7)
  select(bob, 7)

  type(alice, 'h')
  type(bob, 'h')
  select(bob, 8, 1)
  sync()

  expect(bob.state.selection.anchor).toBe(9)
  expect(bob.state.selection.head).toBe(1)
})

it.each([0, 3, 12])('follows a paragraph that is moved and edited at once, offset %i', offset => {
  const { alice, bob, sync, expectDocument } = createCollaboration('Alpha one.\nGamma three.')
  const start = alice.state.doc.child(0).nodeSize
  select(alice, start + 1 + offset)

  const moved = bob.state.doc.child(1)
  bob.dispatch(
    bob.state.tr.delete(start, start + moved.nodeSize).insert(0, paragraph('Gamma three. More')),
  )
  sync()

  expectDocument('Gamma three. More\nAlpha one.')
  expect(alice.state.selection.head).toBe(1 + offset)
})

it('keeps the offset when a peer writes the text around the caret again', () => {
  const { alice, first } = createCollaboration('Hello')
  select(alice, 6)

  const remote = new Y.Doc()
  Y.applyUpdate(remote, Y.encodeStateAsUpdate(first))
  const block = remote.getXmlFragment('prosemirror').get(0) as Y.XmlElement
  const text = block.get(0) as Y.XmlText
  remote.transact(() => {
    text.delete(0, text.length)
    text.insert(0, 'Hello there')
  })
  Y.applyUpdate(first, Y.encodeStateAsUpdate(remote))
  remote.destroy()

  expect(alice.state.doc.textContent).toBe('Hello there')
  expect(alice.state.selection.head).toBe(6)
})

it('stays at the start of an empty block when a peer types into it and adds a block', () => {
  const heading = schema.node('heading', { level: 2 })
  const { alice, bob, sync } = createCollaboration(documentOf(paragraph('Intro'), heading))
  select(alice, 8)

  bob.dispatch(bob.state.tr.insertText('Title', 8).insert(0, schema.node('paragraph')))
  sync()

  const { $head } = alice.state.selection
  expect($head.parent.textContent).toBe('Title')
  expect($head.parentOffset).toBe(0)
})
