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

it.each([0, 12])('follows a paragraph that is moved and edited at once, offset %i', offset => {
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

// Edits the shared text directly, because an editor can write the same change differently
const editRemoteText = (document: Y.Doc, edit: (text: Y.XmlText) => void) => {
  const remote = new Y.Doc()
  Y.applyUpdate(remote, Y.encodeStateAsUpdate(document))
  const block = remote.getXmlFragment('prosemirror').get(0) as Y.XmlElement
  remote.transact(() => edit(block.get(0) as Y.XmlText))
  Y.applyUpdate(document, Y.encodeStateAsUpdate(remote))
  remote.destroy()
}

it('keeps the offset when a peer writes the text around the caret again', () => {
  const { alice, first } = createCollaboration('Hello')
  select(alice, 6)

  editRemoteText(first, text => {
    text.delete(0, text.length)
    text.insert(0, 'Hello there')
  })

  expect(alice.state.doc.textContent).toBe('Hello there')
  expect(alice.state.selection.head).toBe(6)
})

it.each([
  { anchor: 2, head: 3 },
  { anchor: 3, head: 2 },
])('keeps the direction of selection $anchor/$head when a peer deletes one end', range => {
  const { alice, first } = createCollaboration('aaaa')
  select(alice, range.anchor, range.head)

  editRemoteText(first, text => {
    text.delete(1, 1)
    text.insert(0, 'aaa')
  })

  expect(alice.state.doc.textContent).toBe('aaaaaa')
  expect(alice.state.selection.anchor).toBe(range.anchor)
  expect(alice.state.selection.head).toBe(range.head)
})
