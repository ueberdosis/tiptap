import type { Node } from 'prosemirror-model'
import { Schema } from 'prosemirror-model'
import { nodes as basicNodes, marks } from 'prosemirror-schema-basic'
import { addListNodes } from 'prosemirror-schema-list'
import { TextSelection } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'
import {
  addRowBefore,
  CellSelection,
  deleteRow,
  mergeCells,
  splitCell,
  TableMap,
  tableNodes,
} from 'prosemirror-tables'
import { expect, it } from 'vite-plus/test'
import { undo, yUndoPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'

const basicSchema = new Schema({ nodes: basicNodes, marks })

const tableSchema = new Schema({
  nodes: addListNodes(basicSchema.spec.nodes, 'paragraph block*', 'block').append(
    tableNodes({
      tableGroup: 'block',
      cellContent: 'block+',
      cellAttributes: {},
    }),
  ),
  marks,
})

const text = tableSchema.text.bind(tableSchema)
const paragraph = (value: string) =>
  tableSchema.node('paragraph', null, value ? text(value) : undefined)
const listItem = (...content: Node[]) => tableSchema.node('list_item', null, content)
const bulletList = (...items: Node[]) => tableSchema.node('bullet_list', null, items)
const cell = (content: Node | Node[]) =>
  tableSchema.node('table_cell', null, Array.isArray(content) ? content : [content])
const row = (...cells: Node[]) => tableSchema.node('table_row', null, cells)
const table = (...rows: Node[]) => tableSchema.node('table', null, rows)
const doc = (...content: Node[]) => tableSchema.node('doc', null, content)

const cellAt = (view: EditorView, rowIndex: number, columnIndex: number) => {
  const tableNode = view.state.doc.firstChild!
  const offset = TableMap.get(tableNode).positionAt(rowIndex, columnIndex, tableNode)
  return offset + 1
}

const selectCell = (view: EditorView, rowIndex: number, columnIndex: number, offset = 0) => {
  const position = cellAt(view, rowIndex, columnIndex) + 2 + offset
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, position)))
}

it.each([
  { editedColumn: 0, name: 'the edited cell' },
  { editedColumn: 1, name: 'a different cell' },
])('keeps typing in $name when a peer inserts a row before it', ({ editedColumn }) => {
  const initial = doc(
    table(
      row(cell(paragraph('A1')), cell(paragraph('B1'))),
      row(cell(paragraph('A2')), cell(paragraph('B2'))),
    ),
  )
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)

  selectCell(alice, 1, 0)
  selectCell(bob, 1, editedColumn, 2)
  expect(addRowBefore(alice.state, alice.dispatch)).toBe(true)
  bob.dispatch(bob.state.tr.insertText('X'))
  sync()

  const editedRow = row(
    cell(paragraph(editedColumn === 0 ? 'A2X' : 'A2')),
    cell(paragraph(editedColumn === 1 ? 'B2X' : 'B2')),
  )
  expectDocument(
    doc(
      table(
        row(cell(paragraph('A1')), cell(paragraph('B1'))),
        row(cell(paragraph('')), cell(paragraph(''))),
        editedRow,
      ),
    ),
  )
})

it('keeps a peer typing in a valid cell after their row is deleted', () => {
  const initial = doc(
    table(
      row(cell(paragraph('A1')), cell(paragraph('B1'))),
      row(cell(paragraph('A2')), cell(paragraph('B2'))),
    ),
  )
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)

  selectCell(alice, 1, 0)
  selectCell(bob, 1, 1, 2)
  expect(deleteRow(alice.state, alice.dispatch)).toBe(true)
  sync()

  expect(() => {
    bob.dispatch(bob.state.tr.insertText('X'))
  }).not.toThrow()
  sync()

  expect(bob.state.selection.from).toBeLessThanOrEqual(bob.state.doc.content.size)
  expectDocument(doc(table(row(cell(paragraph('A1')), cell(paragraph('B1X'))))))
})

it('undoes a local row insertion without removing a peer edit', () => {
  const initial = doc(
    table(
      row(cell(paragraph('A1')), cell(paragraph('B1'))),
      row(cell(paragraph('A2')), cell(paragraph('B2'))),
    ),
  )
  const { alice, bob, sync, expectDocument } = createCollaboration(initial, 1, true)

  selectCell(alice, 0, 0)
  selectCell(bob, 0, 1, 2)
  yUndoPluginKey.getState(alice.state)!.undoManager.stopCapturing()
  expect(addRowBefore(alice.state, alice.dispatch)).toBe(true)
  bob.dispatch(bob.state.tr.insertText('X'))
  sync()

  undo(alice.state)
  sync()

  expectDocument(
    doc(
      table(
        row(cell(paragraph('A1')), cell(paragraph('B1X'))),
        row(cell(paragraph('A2')), cell(paragraph('B2'))),
      ),
    ),
  )
})

it('preserves formatted and nested cell content through merge and split', () => {
  const nested = bulletList(
    listItem(
      paragraph('Parent'),
      bulletList(listItem(paragraph('Child one')), listItem(paragraph('Child two'))),
    ),
  )
  const formatted = tableSchema.node('paragraph', null, [
    text('Bold', [tableSchema.mark('strong')]),
    text(' and '),
    text('italic', [tableSchema.mark('em')]),
  ])
  const initial = doc(
    table(
      row(cell([formatted]), cell([nested]), cell(paragraph('C1'))),
      row(cell(paragraph('Bottom left')), cell(paragraph('Bottom middle')), cell(paragraph('C2'))),
    ),
  )
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)

  const firstCell = cellAt(alice, 0, 0)
  const secondCell = cellAt(alice, 0, 1)
  alice.dispatch(
    alice.state.tr.setSelection(CellSelection.create(alice.state.doc, firstCell, secondCell)),
  )
  selectCell(bob, 0, 2, 2)
  expect(mergeCells(alice.state, alice.dispatch)).toBe(true)
  bob.dispatch(bob.state.tr.insertText('X'))
  sync()

  const mergedCell = tableSchema.node('table_cell', { colspan: 2, rowspan: 1, colwidth: null }, [
    formatted,
    nested,
  ])
  const mergedTable = doc(
    table(
      row(mergedCell, cell(paragraph('C1X'))),
      row(cell(paragraph('Bottom left')), cell(paragraph('Bottom middle')), cell(paragraph('C2'))),
    ),
  )
  expectDocument(mergedTable)

  selectCell(alice, 0, 0)
  expect(splitCell(alice.state, alice.dispatch)).toBe(true)
  sync()

  expectDocument(
    doc(
      table(
        row(cell([formatted, nested]), cell(paragraph('')), cell(paragraph('C1X'))),
        row(
          cell(paragraph('Bottom left')),
          cell(paragraph('Bottom middle')),
          cell(paragraph('C2')),
        ),
      ),
    ),
  )
})
