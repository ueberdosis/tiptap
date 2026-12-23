import type { Node } from 'prosemirror-model'
import { Schema } from 'prosemirror-model'
import { addListNodes, sinkListItem } from 'prosemirror-schema-list'
import { TextSelection } from 'prosemirror-state'
import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { undo, ySyncPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

const paragraph = (value: string) => schema.node('paragraph', null, value ? schema.text(value) : [])
const documentWith = (...blocks: Node[]) => schema.node('doc', null, blocks)

it.each([
  { split: 3, expected: 'aXb\ncd' },
  { split: 5, expected: 'aXbcd\n' },
])('keeps typing in the original paragraph after a split at $split', ({ split, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd')
  alice.dispatch(alice.state.tr.split(split))
  bob.dispatch(bob.state.tr.insertText('X', 2))
  sync()
  expectDocument(expected)
})

it('splits two different paragraphs concurrently', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\ncd')
  alice.dispatch(alice.state.tr.split(2))
  bob.dispatch(bob.state.tr.split(6))
  sync()
  expectDocument('a\nb\nc\nd')
})

it.each([
  { firstId: 1, expected: 'ab\nA\nB\ncd' },
  { firstId: 2, expected: 'ab\nB\nA\ncd' },
])('keeps both inserted paragraphs with Alice as client $firstId', ({ firstId, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\ncd', firstId)
  alice.dispatch(alice.state.tr.insert(4, paragraph('A')))
  bob.dispatch(bob.state.tr.insert(4, paragraph('B')))
  sync()
  expectDocument(expected)
})

it.each([
  { position: 2, expected: 'aXb\nef' },
  { position: 6, expected: 'ab\nef' },
  { position: 10, expected: 'ab\neXf' },
])('deletes a block while a peer types at $position', ({ position, expected }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\ncd\nef')
  alice.dispatch(alice.state.tr.delete(4, 8))
  bob.dispatch(bob.state.tr.insertText('X', position))
  sync()
  expectDocument(expected)
})

it('deletes the same paragraph only once', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\ncd\nef')
  alice.dispatch(alice.state.tr.delete(4, 8))
  bob.dispatch(bob.state.tr.delete(4, 8))
  sync()
  expectDocument('ab\nef')
})

it('keeps the edited sibling when deleting an identical paragraph', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\nab\nab')
  alice.dispatch(alice.state.tr.delete(4, 8))
  bob.dispatch(bob.state.tr.insertText('X', 10))
  sync()
  expectDocument('ab\naXb')
})

it('keeps typing in the retained block when joining paragraphs', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\ncd')
  alice.dispatch(alice.state.tr.join(4))
  bob.dispatch(bob.state.tr.insertText('X', 2))
  sync()
  expectDocument('aXbcd')
})

it('moves a paragraph past a sibling that another writer edits', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\ncd\nef')
  const last = alice.state.doc.child(2)
  alice.dispatch(alice.state.tr.delete(8, 12).insert(0, last))
  bob.dispatch(bob.state.tr.insertText('X', 6))
  sync()
  expectDocument('ef\nab\ncXd')
})

it('preserves typing while changing a heading level', () => {
  const heading = (level: number, value: string) =>
    schema.node('heading', { level }, schema.text(value))
  const { alice, bob, sync, expectDocument } = createCollaboration(documentWith(heading(1, 'ab')))
  alice.dispatch(alice.state.tr.setNodeMarkup(0, undefined, { level: 2 }))
  bob.dispatch(bob.state.tr.insertText('X', 2))
  sync()
  expectDocument(documentWith(heading(2, 'aXb')))
})

it('keeps nested typing when another writer adds a paragraph to the quote', () => {
  const quote = (...blocks: Node[]) => documentWith(schema.node('blockquote', null, blocks))
  const { alice, bob, sync, expectDocument } = createCollaboration(quote(paragraph('ab')))
  alice.dispatch(alice.state.tr.insert(1, paragraph('')))
  bob.dispatch(bob.state.tr.insertText('X', 3))
  sync()
  expectDocument(quote(paragraph(''), paragraph('aXb')))
})

it('pastes multiple blocks while a peer edits the next paragraph', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab\ncd')
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 2)))
  expect(alice.pasteText('X\nY')).toBe(true)
  bob.dispatch(bob.state.tr.insertText('!', 6))
  sync()
  expectDocument('aX\nYb\nc!d')
})

it.each(['hard_break', 'image'])('keeps edits on both sides of a %s', type => {
  const atom = schema.node(type, type === 'image' ? { src: 'example.png' } : null)
  const content = (left: string, right: string) =>
    documentWith(schema.node('paragraph', null, [schema.text(left), atom, schema.text(right)]))
  const { alice, bob, sync, expectDocument } = createCollaboration(content('ab', 'cd'))
  alice.dispatch(alice.state.tr.insertText('X', 2))
  bob.dispatch(bob.state.tr.insertText('Y', 5))
  sync()
  expectDocument(content('aXb', 'cYd'))
})

it('keeps both new empty paragraphs when two writers split at the end', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('ab')
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(3))
  sync()
  expectDocument('ab\n\n')
})

it.each([
  { firstId: 1, position: 3, expected: 'ab\n\ncd' },
  { firstId: 2, position: 3, expected: 'ab\n\ncd' },
  { firstId: 1, position: 2, expected: 'a\n\nbcd' },
  { firstId: 1, position: 4, expected: 'abc\n\nd' },
  { firstId: 1, position: 1, expected: '\n\nabcd' },
])(
  'keeps both breaks and one copy of the text at $position with Alice as client $firstId',
  ({ firstId, position, expected }) => {
    const { alice, bob, sync, expectDocument } = createCollaboration('abcd', firstId)
    alice.dispatch(alice.state.tr.split(position))
    bob.dispatch(bob.state.tr.split(position))
    sync()
    expectDocument(expected)
  },
)

it('keeps an independent insertion that matches the split text', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd')
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.insert(6, paragraph('cd')))
  sync()
  expectDocument('ab\ncd\ncd')
})

it('keeps matching text from splits in adjacent paragraphs', () => {
  const lineBreak = schema.node('hard_break')
  const last = schema.node('paragraph', null, [lineBreak, schema.text('ef')])
  const original = schema.node('paragraph', null, [schema.text('cd'), lineBreak, schema.text('ef')])
  const { alice, bob, sync, expectDocument } = createCollaboration(
    documentWith(paragraph('abcd'), original),
  )
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(9))
  sync()
  expectDocument(documentWith(paragraph('ab'), paragraph('cd'), paragraph('cd'), last))
})

it('keeps a paragraph edited before the splits sync', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd')
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(3))
  bob.dispatch(bob.state.tr.insertText('X', 5))
  sync()
  expectDocument('ab\ncd\nXcd')
})

it('keeps identical replacements by both writers after the split', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abcd')
  for (const view of [alice, bob]) {
    view.dispatch(view.state.tr.split(3))
    view.dispatch(view.state.tr.insertText('X', 5, 6))
  }
  sync()
  expectDocument('ab\nXd\nXd')
})

const send = (from: Y.Doc, to: Y.Doc) => Y.applyUpdate(to, Y.encodeStateAsUpdate(from))

it('keeps delayed typing from a third writer in the emptied paragraph', () => {
  const { alice, bob, first, sync, join, expectDocument } = createCollaboration('abcd')
  const carol = join()
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(3))
  send(first, carol.doc)
  carol.view.dispatch(carol.view.state.tr.insertText('X', 6))
  sync()
  send(carol.doc, first)
  sync()
  send(first, carol.doc)
  expectDocument('ab\nX\ncd')
})

it('handles three splits when the middle copy arrives already empty', () => {
  const { alice, bob, first, second, join, sync, expectDocument } = createCollaboration('abcd')
  const carol = join()
  for (const view of [alice, bob, carol.view]) view.dispatch(view.state.tr.split(3))
  send(carol.doc, second)
  send(second, first)
  sync()
  send(first, carol.doc)
  expectDocument('ab\n\n\ncd')
})

it('lets a third peer resolve both splits while the writers are offline', () => {
  const { alice, bob, first, second, join, expectDocument } = createCollaboration('abcd')
  const carol = join()
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(3))
  Y.applyUpdate(
    carol.doc,
    Y.mergeUpdates([Y.encodeStateAsUpdate(first), Y.encodeStateAsUpdate(second)]),
  )
  expect(carol.view.state.doc.textContent).toBe('abcd')
  send(carol.doc, first)
  send(carol.doc, second)
  expectDocument('ab\n\ncd')
})

it('keeps existing duplicate paragraphs when a new peer joins', () => {
  const { alice, bob, sync, join, expectDocument } = createCollaboration('ab')
  for (const view of [alice, bob]) view.dispatch(view.state.tr.insert(4, paragraph('cd')))
  sync()
  join()
  expectDocument('ab\ncd\ncd')
})

it('keeps formatting changes within the moved text', () => {
  const suffix = [schema.text('c', [schema.mark('strong')]), schema.text('d')]
  const original = schema.node('paragraph', null, [schema.text('ab'), ...suffix])
  const { alice, bob, sync, expectDocument } = createCollaboration(documentWith(original))
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(3))
  sync()
  expectDocument(
    documentWith(paragraph('ab'), paragraph(''), schema.node('paragraph', null, suffix)),
  )
})

it('keeps the inline atom when the split copies the prefix', () => {
  const suffix = [schema.node('hard_break'), schema.text('cd')]
  const original = schema.node('paragraph', null, [schema.text('ab'), ...suffix])
  const { alice, bob, sync, expectDocument } = createCollaboration(documentWith(original))
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(3))
  sync()
  expectDocument(
    documentWith(paragraph('ab'), paragraph(''), schema.node('paragraph', null, suffix)),
  )
})

it('leaves the shared document untouched while viewing a snapshot', () => {
  const { alice, bob, first, second } = createCollaboration('abcd')
  alice.dispatch(alice.state.tr.split(3))
  bob.dispatch(bob.state.tr.split(3))
  const snapshot = Y.snapshot(first)
  ySyncPluginKey.getState(alice.state)!.binding.renderSnapshot(snapshot, snapshot)
  send(second, first)
  expect(first.getXmlFragment('prosemirror').toString()).toBe(
    '<paragraph>ab</paragraph><paragraph>cd</paragraph><paragraph>cd</paragraph>',
  )
})

it.each([
  { writer: 'alice', expected: 'abcd\ncd' },
  { writer: 'bob', expected: 'abcd\n' },
] as const)(
  'restores the deleted suffix when $writer undoes a concurrent split',
  ({ writer, expected }) => {
    const clients = createCollaboration('abcd', 1, true)
    const { alice, bob, sync, expectDocument } = clients
    alice.dispatch(alice.state.tr.split(3))
    bob.dispatch(bob.state.tr.split(3))
    sync()
    // Undo still restores the original suffix even if the other writer kept a copy.
    undo(clients[writer].state)
    sync()
    expectDocument(expected)
  },
)

it('keeps one copy of the moved text when two writers split the same list item', () => {
  const listSchema = new Schema({
    nodes: addListNodes(schema.spec.nodes, 'paragraph block*', 'block'),
    marks: schema.spec.marks,
  })
  const item = (value: string) =>
    listSchema.node(
      'list_item',
      null,
      listSchema.node('paragraph', null, value ? listSchema.text(value) : []),
    )
  const list = (...items: Node[]) =>
    listSchema.node('doc', null, listSchema.node('bullet_list', null, items))
  const { alice, bob, sync, expectDocument } = createCollaboration(list(item('abcd')))
  alice.dispatch(alice.state.tr.split(5, 2))
  bob.dispatch(bob.state.tr.split(5, 2))
  sync()
  expectDocument(list(item('ab'), item(''), item('cd')))
})

it('preserves edits to the parent item while another writer indents its sibling', () => {
  const listSchema = new Schema({
    nodes: addListNodes(schema.spec.nodes, 'paragraph block*', 'block'),
    marks: schema.spec.marks,
  })
  const item = (value: string, ...children: Node[]) =>
    listSchema.node('list_item', null, [
      listSchema.node('paragraph', null, listSchema.text(value)),
      ...children,
    ])
  const list = (...items: Node[]) => listSchema.node('bullet_list', null, items)
  const initial = listSchema.node('doc', null, list(item('ab'), item('cd')))
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)
  alice.dispatch(alice.state.tr.setSelection(TextSelection.create(alice.state.doc, 9)))
  expect(sinkListItem(listSchema.nodes.list_item)(alice.state, alice.dispatch)).toBe(true)
  bob.dispatch(bob.state.tr.insertText('X', 4))
  sync()
  expectDocument(listSchema.node('doc', null, list(item('aXb', list(item('cd'))))))
})

it('edits separate cells of the same table row', () => {
  const tableSchema = new Schema({
    nodes: schema.spec.nodes.append({
      table: { group: 'block', content: 'row+', toDOM: () => ['table', ['tbody', 0]] },
      row: { content: 'cell+', toDOM: () => ['tr', 0] },
      cell: { content: 'paragraph+', toDOM: () => ['td', 0] },
    }),
    marks: schema.spec.marks,
  })
  const cell = (value: string) =>
    tableSchema.node('cell', null, tableSchema.node('paragraph', null, tableSchema.text(value)))
  const table = (left: string, right: string) =>
    tableSchema.node(
      'doc',
      null,
      tableSchema.node('table', null, tableSchema.node('row', null, [cell(left), cell(right)])),
    )
  const { alice, bob, sync, expectDocument } = createCollaboration(table('ab', 'cd'))
  alice.dispatch(alice.state.tr.insertText('X', 5))
  bob.dispatch(bob.state.tr.insertText('Y', 11))
  sync()
  expectDocument(table('aXb', 'cYd'))
})
