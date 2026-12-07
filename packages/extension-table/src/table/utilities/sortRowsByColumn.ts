import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { AllSelection, NodeSelection, Selection, TextSelection } from '@tiptap/pm/state'
import { CellSelection, findTable, TableMap } from '@tiptap/pm/tables'

import { isCellSelection } from './isCellSelection.js'
import { longestIncreasingSubsequence } from './longestIncreasingSubsequence.js'

export type SortDirection = 'asc' | 'desc'

// "Item 2" before "Item 10", and "a" next to "A".
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

function isHeaderRow(row: PMNode): boolean {
  let header = true

  row.forEach(cell => {
    if (cell.type.spec.tableRole !== 'header_cell') {
      header = false
    }
  })

  return header
}

/**
 * Sorts the rows of the table around a position by the text in one column, as Word and
 * spreadsheets do: whole rows move, so each row keeps its cells together.
 *
 * Header rows, whose cells are all header cells, keep their places. Empty cells sort last
 * in both directions. A table with a cell that spans rows is not sorted, since its rows
 * cannot move apart.
 *
 * Only the rows that change places move, each with its own steps, and the longest run of rows
 * that keep their order stays untouched. In a collaborative editor, an edit made at the same
 * time in a row that stays survives the sort. An edit in a row that moves can be lost, since
 * a move deletes the row and inserts it again.
 *
 * @param tr - The transaction to sort in.
 * @param options - The column, the direction, and the table's position or a position inside
 * it, in `tr.doc`.
 * @param apply - Whether to change `tr`, or only check.
 * @returns Whether the rows can be sorted and their order changes.
 */
export function sortRowsByColumn(
  tr: Transaction,
  { index, direction, pos }: { index: number; direction: SortDirection; pos: number },
  apply: boolean,
): boolean {
  if (!Number.isInteger(pos) || pos < 0 || pos > tr.doc.content.size) {
    return false
  }

  // The table's own position, as a node view's `getPos()` gives it, lies just outside it.
  const atTable = tr.doc.nodeAt(pos)?.type.spec.tableRole === 'table'
  const table = findTable(tr.doc.resolve(atTable ? pos + 1 : pos))

  if (!table) {
    return false
  }

  const map = TableMap.get(table.node)

  if (!Number.isInteger(index) || index < 0 || index >= map.width) {
    return false
  }

  const rows = Array.from({ length: table.node.childCount }, (_, row) => table.node.child(row))
  // One pass over the cells, since `findCell()` would scan the grid for each of them.
  let spansRows = false

  rows.forEach(row =>
    row.forEach(cell => {
      if (cell.attrs.rowspan > 1) {
        spansRows = true
      }
    }),
  )

  if (spansRows) {
    return false
  }

  const dataRows = rows.map((_, row) => row).filter(row => !isHeaderRow(rows[row]))
  const textOf = (row: number) =>
    table.node.nodeAt(map.map[row * map.width + index])?.textContent.trim() ?? ''

  const sorted = [...dataRows].sort((a, b) => {
    const textA = textOf(a)
    const textB = textOf(b)

    if (!textA || !textB) {
      return Number(!textA) - Number(!textB)
    }

    const order = collator.compare(textA, textB)

    return direction === 'asc' ? order : -order
  })

  // The row that ends up at each index.
  const order = rows.map((_, row) => row)

  dataRows.forEach((slot, rank) => {
    order[slot] = sorted[rank]
  })

  if (order.every((row, slot) => row === slot)) {
    return false
  }

  if (apply) {
    const selection = tr.selection

    moveRows(tr, table.start, rows, order, dataRows)
    tr.setSelection(moveSelection(tr.doc, selection, table.start, rows, order))
  }

  return true
}

/**
 * Puts the rows in `order` with as few moves as possible. Header rows stay, and so do the
 * data rows of a longest run that is already in order. Every other row is deleted and
 * inserted at its new place.
 */
function moveRows(
  tr: Transaction,
  tableStart: number,
  rows: PMNode[],
  order: number[],
  dataRows: number[],
) {
  const isData = new Set(dataRows)
  const headersBefore = (index: number) =>
    rows.slice(0, index).filter((_, row) => !isData.has(row)).length
  // A data row can stay only when it ends up between the same header rows as before.
  const candidates = order.filter(
    (row, slot) => isData.has(row) && headersBefore(row) === headersBefore(slot),
  )
  const staying = new Set([
    ...rows.map((_, row) => row).filter(row => !isData.has(row)),
    ...longestIncreasingSubsequence(candidates),
  ])
  let pos = tableStart + rows.reduce((size, row) => size + row.nodeSize, 0)

  // From the end, so the positions of the rows before stay valid.
  for (let row = rows.length - 1; row >= 0; row -= 1) {
    pos -= rows[row].nodeSize

    if (!staying.has(row)) {
      tr.delete(pos, pos + rows[row].nodeSize)
    }
  }

  // From the start, so every row before the slot is already in place.
  order.forEach(row => {
    if (!staying.has(row)) {
      tr.insert(pos, rows[row])
    }

    pos += rows[row].nodeSize
  })
}

/**
 * Keeps the selection where it belongs after the sort. A moved row is deleted and inserted
 * again, which would otherwise put a selection in it next to where the row was.
 *
 * A cursor or text selection moves with its row, so it stays on its text. A cell selection
 * stays on the same rows and columns, since it marks a range of the table. Moving only its
 * corner cells with their rows would select a different range.
 */
function moveSelection(
  doc: PMNode,
  selection: Selection,
  tableStart: number,
  rows: PMNode[],
  order: number[],
): Selection {
  const oldStarts: number[] = []
  const newStarts: number[] = []
  let offset = tableStart

  rows.forEach(row => {
    oldStarts.push(offset)
    offset += row.nodeSize
  })

  offset = tableStart
  order.forEach(row => {
    newStarts[row] = offset
    offset += rows[row].nodeSize
  })

  const tableEnd = offset
  const move = (pos: number) => {
    if (pos < tableStart || pos >= tableEnd) {
      return pos
    }

    const row = oldStarts.findIndex(
      (start, index) => pos >= start && pos < start + rows[index].nodeSize,
    )

    return row < 0 ? pos : newStarts[row] + pos - oldStarts[row]
  }

  // A cell selection in another table, even one nested in a row, only moves with its row.
  if (isCellSelection(selection) && selection.$anchorCell.start(-1) !== tableStart) {
    return CellSelection.create(doc, move(selection.$anchorCell.pos), move(selection.$headCell.pos))
  }

  if (isCellSelection(selection)) {
    const oldMap = TableMap.get(selection.$anchorCell.node(-1))
    const newMap = TableMap.get(doc.resolve(tableStart).parent)
    const samePlace = (cellPos: number) => {
      const { top, left } = oldMap.findCell(cellPos - tableStart)

      return tableStart + newMap.map[top * newMap.width + left]
    }

    return CellSelection.create(
      doc,
      samePlace(selection.$anchorCell.pos),
      samePlace(selection.$headCell.pos),
    )
  }

  if (selection instanceof TextSelection) {
    return TextSelection.create(doc, move(selection.anchor), move(selection.head))
  }

  if (selection instanceof NodeSelection) {
    return NodeSelection.create(doc, move(selection.from))
  }

  if (selection instanceof AllSelection) {
    return new AllSelection(doc)
  }

  return Selection.near(doc.resolve(move(selection.from)))
}
