import { GapCursor } from 'prosemirror-gapcursor'
import { Schema } from 'prosemirror-model'
import type { Node, ResolvedPos } from 'prosemirror-model'
import { Selection, SelectionRange, TextSelection } from 'prosemirror-state'
import type { Transaction } from 'prosemirror-state'
import { CellSelection, tableNodes } from 'prosemirror-tables'
import type { EditorView } from 'prosemirror-view'
import { expect, it } from 'vite-plus/test'
import { getRelativeSelection, redo, undo, ySyncPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema as baseSchema } from '../utils/testSchema.js'

const schema = new Schema({
  nodes: baseSchema.spec.nodes.append(
    tableNodes({ tableGroup: 'block', cellContent: 'block+', cellAttributes: {} }),
  ),
  marks: baseSchema.spec.marks,
})
const paragraph = (text: string) => schema.node('paragraph', null, schema.text(text))
const cell = (text: string) => schema.node('table_cell', null, paragraph(text))
const table = (...texts: string[]) =>
  schema.node('table', null, schema.node('table_row', null, texts.map(cell)))
const doc = (...blocks: Node[]) => schema.node('doc', null, blocks)

// A table with two cells is 16 wide. Its cells start at 2 and 8.
const twoTables = () => doc(table('A1', 'B1'), table('A2', 'B2'), paragraph('After'))
const tableAndParagraph = () => doc(table('A1', 'B1'), paragraph('After'))

const noteSchema = new Schema({
  nodes: schema.spec.nodes.append({
    note: { group: 'inline', inline: true, content: 'block+', toDOM: () => ['span', 0] },
  }),
})
const noteTable = (...texts: string[]) =>
  noteSchema.node(
    'table',
    null,
    noteSchema.node(
      'table_row',
      null,
      texts.map(text =>
        noteSchema.node(
          'table_cell',
          null,
          noteSchema.node('paragraph', null, noteSchema.text(text)),
        ),
      ),
    ),
  )

const gapCursor = (document: Node, pos: number) => new GapCursor(document.resolve(pos))
const select = (view: EditorView, selection: Selection) =>
  view.dispatch(view.state.tr.setSelection(selection))
const expectSelection = (view: EditorView, selection: Selection) => {
  expect(view.state.selection.toJSON()).toEqual(selection.toJSON())
  expect(view.state.selection.eq(selection)).toBe(true)
}
const typeAtEnd = (view: EditorView) =>
  view.dispatch(view.state.tr.insertText('!', view.state.doc.content.size - 1))

it.each<{ name: string; edit: (tr: Transaction) => Transaction; pos: number }>([
  { name: 'below', edit: tr => tr.insertText('!', tr.doc.content.size - 1), pos: 16 },
  { name: 'above', edit: tr => tr.insert(0, paragraph('New')), pos: 21 },
  { name: 'in the table before it', edit: tr => tr.insertText('XX', 4), pos: 18 },
  { name: 'in the table after it', edit: tr => tr.insertText('XX', 20), pos: 16 },
])('keeps a gap cursor after a remote edit $name', ({ edit, pos }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration(twoTables())
  select(alice, gapCursor(alice.state.doc, 16))
  bob.dispatch(edit(bob.state.tr))
  sync()
  expectSelection(alice, gapCursor(alice.state.doc, pos))
  alice.dispatch(alice.state.tr.insert(pos, paragraph('Typed')))
  sync()
  expectDocument(bob.state.doc)
  expect(alice.state.doc.resolve(pos).nodeAfter?.textContent).toBe('Typed')
})

it('keeps a gap cursor at the start of the document', () => {
  const { alice, bob, sync } = createCollaboration(tableAndParagraph())
  select(alice, gapCursor(alice.state.doc, 0))
  typeAtEnd(bob)
  sync()
  expectSelection(alice, gapCursor(alice.state.doc, 0))
})

it.each<{ name: string; edit: (tr: Transaction) => Transaction; first: number; second: number }>([
  { name: 'below', edit: tr => tr.insertText('!', tr.doc.content.size - 1), first: 2, second: 8 },
  { name: 'above', edit: tr => tr.insert(0, paragraph('New')), first: 7, second: 13 },
  { name: 'in a selected cell', edit: tr => tr.insertText('XX', 4), first: 2, second: 10 },
  { name: 'that adds a cell before', edit: tr => tr.insert(2, cell('00')), first: 8, second: 14 },
])('keeps a cell selection after a remote edit $name', ({ edit, first, second }) => {
  for (const backward of [false, true]) {
    const { alice, bob, sync } = createCollaboration(tableAndParagraph())
    const create = (from: number, to: number) =>
      backward
        ? CellSelection.create(alice.state.doc, to, from)
        : CellSelection.create(alice.state.doc, from, to)
    select(alice, create(2, 8))
    bob.dispatch(edit(bob.state.tr))
    sync()
    expectSelection(alice, create(first, second))
  }
})

it.each<{ name: string; create: (document: Node) => Selection; cursor: number }>([
  { name: 'gap cursor', create: document => gapCursor(document, 0), cursor: 1 },
  {
    name: 'cell selection',
    create: document => CellSelection.create(document, 2, 8),
    cursor: 6,
  },
])('turns a $name into a cursor when a remote user deletes the table', ({ create, cursor }) => {
  const { alice, bob, sync } = createCollaboration(tableAndParagraph())
  select(alice, create(alice.state.doc))
  bob.dispatch(bob.state.tr.delete(0, 16))
  sync()
  expectSelection(alice, TextSelection.create(alice.state.doc, cursor))
})

it.each<{
  name: string
  edit: (tr: Transaction) => Transaction
  anchor: number
  head: number
}>([
  {
    name: 'turns the selected cell into a header cell',
    edit: tr => tr.setNodeMarkup(2, schema.nodes.table_header),
    anchor: 2,
    head: 2,
  },
  { name: 'deletes the selected cell', edit: tr => tr.delete(2, 8), anchor: 2, head: 2 },
  { name: 'deletes one of the selected cells', edit: tr => tr.delete(8, 14), anchor: 2, head: 8 },
])('never selects another cell when a remote user $name', ({ edit, anchor, head }) => {
  const { alice, bob, sync } = createCollaboration(doc(table('A1', 'B1', 'C1'), paragraph('After')))
  select(alice, CellSelection.create(alice.state.doc, anchor, head))
  bob.dispatch(edit(bob.state.tr))
  sync()
  expect(alice.state.doc.eq(bob.state.doc)).toBe(true)
  expect(alice.state.selection).toBeInstanceOf(TextSelection)
})

// Two rows of three cells: the first row starts at 2, 8 and 14, the second at 22, 28 and 34.
const twoRows = () =>
  doc(
    schema.node('table', null, [
      schema.node('table_row', null, ['A1', 'B1', 'C1'].map(cell)),
      schema.node('table_row', null, ['A2', 'B2', 'C2'].map(cell)),
    ]),
    paragraph('After'),
  )

it.each<{ name: string; edit: (tr: Transaction) => Transaction; anchor: number; head: number }>([
  {
    name: 'turns a cell in the middle into a header cell',
    edit: tr => tr.setNodeMarkup(8, schema.nodes.table_header),
    anchor: 2,
    head: 14,
  },
  {
    name: 'adds a column in the middle',
    edit: tr => tr.insert(28, cell('New')).insert(8, cell('New')),
    anchor: 2,
    head: 34,
  },
  {
    name: 'adds a row in the middle',
    edit: tr => tr.insert(21, schema.node('table_row', null, ['X', 'Y', 'Z'].map(cell))),
    anchor: 2,
    head: 34,
  },
])('gives up a cell selection when a remote user $name', ({ edit, anchor, head }) => {
  const { alice, bob, sync } = createCollaboration(twoRows())
  select(alice, CellSelection.create(alice.state.doc, anchor, head))
  bob.dispatch(edit(bob.state.tr))
  sync()
  expect(alice.state.doc.eq(bob.state.doc)).toBe(true)
  expect(alice.state.selection).toBeInstanceOf(TextSelection)
})

it.each<{ name: string; edit: (tr: Transaction) => Transaction; head: number }>([
  { name: 'types in a cell in the middle', edit: tr => tr.insertText('XX', 10), head: 36 },
  {
    name: 'replaces the text of a cell in the middle',
    edit: tr => tr.replaceWith(9, 13, paragraph('Z')),
    head: 33,
  },
  {
    name: 'changes the width of a cell in the middle',
    edit: tr => tr.setNodeAttribute(8, 'colwidth', [80]),
    head: 34,
  },
  {
    name: 'adds a row below',
    edit: tr => tr.insert(41, schema.node('table_row', null, ['X', 'Y', 'Z'].map(cell))),
    head: 34,
  },
])('keeps a cell selection when a remote user $name', ({ edit, head }) => {
  const { alice, bob, sync } = createCollaboration(twoRows())
  select(alice, CellSelection.create(alice.state.doc, 2, 34))
  bob.dispatch(edit(bob.state.tr))
  sync()
  expect(alice.state.doc.eq(bob.state.doc)).toBe(true)
  expectSelection(alice, CellSelection.create(alice.state.doc, 2, head))
})

it('returns to every selected cell when undo brings back a cell in the middle', () => {
  const { alice } = createCollaboration(twoRows(), 1, true)
  select(alice, CellSelection.create(alice.state.doc, 2, 34))
  alice.dispatch(alice.state.tr.setNodeMarkup(8, schema.nodes.table_header))

  for (let cycle = 0; cycle < 2; cycle++) {
    undo(alice.state)
    expectSelection(alice, CellSelection.create(alice.state.doc, 2, 34))
    redo(alice.state)
    expectSelection(alice, CellSelection.create(alice.state.doc, 2, 34))
  }
})

it('returns to a cell selection when undo brings the deleted cells back', () => {
  const { alice } = createCollaboration(tableAndParagraph(), 1, true)
  select(alice, CellSelection.create(alice.state.doc, 2, 8))
  alice.dispatch(alice.state.tr.delete(0, 16))

  for (let cycle = 0; cycle < 2; cycle++) {
    undo(alice.state)
    expectSelection(alice, CellSelection.create(alice.state.doc, 2, 8))
    redo(alice.state)
    expect(alice.state.doc.eq(doc(paragraph('After')))).toBe(true)
  }
})

it('returns to a gap cursor on undo and to the text cursor on redo', () => {
  const { alice, bob, sync } = createCollaboration(tableAndParagraph(), 1, true)
  select(alice, gapCursor(alice.state.doc, 0))
  const { tr } = alice.state
  tr.insert(0, paragraph('x'))
  alice.dispatch(tr.setSelection(TextSelection.create(tr.doc, 2)))
  sync()
  typeAtEnd(bob)
  sync()

  for (let cycle = 0; cycle < 2; cycle++) {
    undo(alice.state)
    expectSelection(alice, gapCursor(alice.state.doc, 0))
    redo(alice.state)
    expectSelection(alice, TextSelection.create(alice.state.doc, 2))
  }
})

it('returns to a cell selection on undo and redo', () => {
  const { alice } = createCollaboration(tableAndParagraph(), 1, true)
  select(alice, CellSelection.create(alice.state.doc, 2, 8))
  alice.dispatch(alice.state.tr.insertText('XX', 4))

  undo(alice.state)
  expectSelection(alice, CellSelection.create(alice.state.doc, 2, 8))
  redo(alice.state)
  expectSelection(alice, CellSelection.create(alice.state.doc, 2, 10))
})

it('restores the captured selection when it differs from the editor selection', () => {
  const { alice, bob, sync } = createCollaboration(tableAndParagraph())
  const gap = gapCursor(alice.state.doc, 0)
  const cells = CellSelection.create(alice.state.doc, 2, 8)
  const cursor = TextSelection.create(alice.state.doc, 4)
  const { binding } = ySyncPluginKey.getState(alice.state)!

  for (const [current, captured] of [
    [gap, cursor],
    [cursor, gap],
    [cursor, cells],
    [cells, cursor],
  ]) {
    select(alice, Selection.fromJSON(alice.state.doc, current.toJSON()))
    binding!.beforeTransactionSelection = getRelativeSelection(
      binding!,
      alice.state.apply(
        alice.state.tr.setSelection(Selection.fromJSON(alice.state.doc, captured.toJSON())),
      ),
    )
    typeAtEnd(bob)
    sync()
    expectSelection(alice, Selection.fromJSON(alice.state.doc, captured.toJSON()))
  }
})

it.each<{ name: string; before: Node[]; after: Node[]; replace: boolean }>([
  { name: 'keeps', before: [], after: [], replace: false },
  {
    name: 'gives up',
    before: [noteSchema.node('note', null, noteTable('X', 'Y', 'Z'))],
    after: [noteSchema.node('note', null, noteTable('D', 'E', 'F'))],
    replace: true,
  },
])('$name a cell selection in a table next to text', ({ before, after, replace }) => {
  const paragraphNode = noteSchema.node('paragraph', null, [
    ...before,
    noteSchema.text('abc'),
    noteSchema.node('note', null, noteTable('A', 'B', 'C')),
    ...after,
  ])
  const { alice, bob, sync } = createCollaboration(noteSchema.node('doc', null, paragraphNode))
  const cells: number[] = []
  alice.state.doc.descendants((node, pos) => {
    if (node.type.name === 'table_cell' && ['A', 'B', 'C'].includes(node.textContent)) {
      cells.push(pos)
    }
  })
  select(alice, CellSelection.create(alice.state.doc, cells[0], cells[2]))
  bob.dispatch(
    replace
      ? bob.state.tr.setNodeMarkup(cells[1], noteSchema.nodes.table_header)
      : bob.state.tr.insertText('X', cells[1] + 2),
  )
  sync()
  expect(alice.state.doc.eq(bob.state.doc)).toBe(true)
  expect(alice.state.selection).toBeInstanceOf(replace ? TextSelection : CellSelection)
})

/** An app selection that never registered itself with ProseMirror. */
class UnknownSelection extends Selection {
  constructor($pos: ResolvedPos, positions = [$pos]) {
    super(
      $pos,
      $pos,
      positions.map(position => new SelectionRange(position, position)),
    )
  }
  eq(other: Selection) {
    return other instanceof UnknownSelection && other.head === this.head
  }
  map(document: Node, mapping: Parameters<Selection['map']>[1]) {
    return new UnknownSelection(document.resolve(mapping.map(this.head)))
  }
  toJSON() {
    return { type: 'unknown', head: this.head }
  }
}
const failure = () => {
  throw new Error('Not supported')
}

it.each<{ name: string; overrides: Partial<Record<'getBookmark' | 'toJSON', () => unknown>> }>([
  { name: 'no bookmark of its own', overrides: {} },
  { name: 'a bookmark that cannot be created', overrides: { getBookmark: failure } },
  {
    name: 'a bookmark that cannot be mapped',
    overrides: { getBookmark: () => ({ map: failure, resolve: failure }) },
  },
  {
    name: 'a bookmark that cannot be resolved',
    overrides: {
      getBookmark: () => ({
        map() {
          return this
        },
        resolve: failure,
      }),
    },
  },
  { name: 'no JSON', overrides: { toJSON: failure } },
])('falls back to a text cursor for a selection with $name', ({ overrides }) => {
  const { alice, bob, sync, expectDocument } = createCollaboration('abc\ndef')
  select(alice, Object.assign(new UnknownSelection(alice.state.doc.resolve(7)), overrides))
  bob.dispatch(bob.state.tr.insertText('X', 1))
  sync()
  expectSelection(alice, TextSelection.create(alice.state.doc, 8))
  expectDocument('Xabc\ndef')
})

it('restores an unregistered selection through its own bookmark', () => {
  const { alice, bob, sync } = createCollaboration('abc\ndef')
  const bookmarkAt = (pos: number): ReturnType<Selection['getBookmark']> => ({
    map: mapping => bookmarkAt(mapping.mapResult(pos).pos),
    resolve: document => new UnknownSelection(document.resolve(pos)),
  })
  const selection = new UnknownSelection(alice.state.doc.resolve(7))
  select(alice, Object.assign(selection, { getBookmark: () => bookmarkAt(7) }))
  bob.dispatch(bob.state.tr.insertText('X', 1))
  sync()
  expectSelection(alice, new UnknownSelection(alice.state.doc.resolve(8)))
})

it('keeps a selection with several ranges in one block', () => {
  const { alice, bob, sync } = createCollaboration('abc\ndef')
  const create = (document: Node, offset: number): Selection => {
    const positions = [6, 8].map(pos => document.resolve(pos + offset))
    const selection = new UnknownSelection(positions[0], positions)
    const bookmarkAt = (added: number): ReturnType<Selection['getBookmark']> => ({
      map: mapping => bookmarkAt(mapping.map(6 + added) - 6),
      resolve: target => create(target, added),
    })

    return Object.assign(selection, { getBookmark: () => bookmarkAt(offset) })
  }
  select(alice, create(alice.state.doc, 0))
  bob.dispatch(bob.state.tr.insertText('X', 1))
  sync()
  expect(alice.state.selection).toBeInstanceOf(UnknownSelection)
  expect(alice.state.selection.ranges.map(range => range.$from.pos)).toEqual([7, 9])
})
