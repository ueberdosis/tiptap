import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Transaction } from '@tiptap/core/pm/state'
import { AllSelection, NodeSelection, Selection, TextSelection } from '@tiptap/core/pm/state'
import type { Rect } from '@tiptap/core/pm/tables'
import { CellSelection, findTable, TableMap } from '@tiptap/core/pm/tables'
import { StepMap } from '@tiptap/core/pm/transform'

import { acceptsChildTypes } from './acceptsChildTypes.js'
import { isCellSelection } from './isCellSelection.js'
import { longestIncreasingSubsequence } from './longestIncreasingSubsequence.js'
import { MISSING_SLOT } from './missingSlot.js'
import { positionInTable } from './positionInTable.js'

export type SortDirection = 'asc' | 'desc'

// "Item 2" before "Item 10", and "a" next to "A".
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

// A row without cells is no header row, so it sorts as an empty row.
function isHeaderRow(row: PMNode): boolean {
  let header = row.childCount > 0

  row.forEach(cell => {
    if (cell.type.spec.tableRole !== 'header_cell') {
      header = false
    }
  })

  return header
}

function hasMissingSlot(map: TableMap, rect: Rect, row: number): boolean {
  for (let col = rect.left; col < rect.right; col += 1) {
    if (map.map[row * map.width + col] === MISSING_SLOT) {
      return true
    }
  }

  return false
}

// Whether a cell of `row` in the edge columns of `rect` spans columns past it. Call it only on
// a range without missing slots, since `findCell()` throws on them.
function hasCellAcrossEdge(map: TableMap, rect: Rect, row: number): boolean {
  return [rect.left, rect.right - 1].some(col => {
    const cell = map.findCell(map.map[row * map.width + col])

    return cell.left < rect.left || cell.right > rect.right
  })
}

/**
 * Sorts the rows of the table around a position by the text in one column, as Word and
 * spreadsheets do: whole rows move, so each row keeps its cells together.
 *
 * Header rows, whose cells are all header cells, keep their places. Empty cells sort last
 * in both directions. A table with a cell that spans rows is not sorted, since its rows
 * cannot move apart.
 *
 * Only the rows that change places move, each with its own steps. Rows that keep their index
 * stay untouched, and so does the longest run of rows that keep their order between them.
 * The `sortByColumn` command does not run in a collaborative editor, since the collaboration
 * binding rebuilds the sorted rows in the shared document, untouched ones too.
 *
 * @param tr - The transaction to sort in.
 * @param options - The column, the direction, and the table's position or a position inside
 * it, in `tr.doc`. Without `pos`, the table of the selection.
 * @param apply - Whether to change `tr`, or only check.
 * @returns Whether the rows can be sorted and their order changes.
 */
export function sortRowsByColumn(
  tr: Transaction,
  { index, direction, pos }: { index: number; direction: SortDirection; pos?: number },
  apply: boolean,
): boolean {
  const tablePos = positionInTable(tr, pos)
  const table = tablePos === null ? undefined : findTable(tr.doc.resolve(tablePos))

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
  // Read once per row and from the row itself, since `nodeAt()` on the table scans the rows
  // before it, and the comparator runs many times per row.
  let rowStart = 0
  const texts = rows.map((row, rowIndex) => {
    // A row with too few cells has no cell in the column, and the map holds `MISSING_SLOT`
    // there, outside this row. That slot sorts as empty.
    const offset = map.map[rowIndex * map.width + index] - rowStart - 1
    const cell = offset >= 0 && offset < row.content.size ? row.nodeAt(offset) : null

    rowStart += row.nodeSize

    return cell?.textContent.trim() ?? ''
  })

  const sorted = [...dataRows].sort((a, b) => {
    const textA = texts[a]
    const textB = texts[b]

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

  // A table schema can fix the order of row types.
  if (
    !acceptsChildTypes(
      table.node,
      order.map(row => rows[row].type),
    )
  ) {
    return false
  }

  if (apply) {
    const selection = tr.selection
    // Read before the steps, which clear them.
    const storedMarks = tr.storedMarks

    moveRows(tr, table.node, table.start, order)
    tr.setSelection(moveSelection(tr.doc, selection, table.start, rows, order))

    if (selection.empty && storedMarks) {
      tr.setStoredMarks(storedMarks)
    }
  }

  return true
}

/**
 * Puts the rows in `order` with as few moves as possible. Rows that keep their index stay,
 * header rows among them, and so do the rows of a longest run that is already in order
 * between them. Every other row is deleted and inserted at its new place. A table whose
 * schema rejects a state between these steps, such as one with a fixed row count, gets all its
 * rows in one replacement.
 */
function moveRows(tr: Transaction, table: PMNode, tableStart: number, order: number[]) {
  const rows = Array.from({ length: table.childCount }, (_, row) => table.child(row))
  const fixed = rows.map((_, row) => order[row] === row)
  // How many rows that keep their index come before each index, counted once for all rows.
  const fixedBefore: number[] = []
  let count = 0

  fixed.forEach((isFixed, row) => {
    fixedBefore[row] = count
    count += Number(isFixed)
  })

  // Any other row can stay only when it ends up between the same fixed rows as before.
  const candidates = order.filter(
    (row, slot) => !fixed[row] && fixedBefore[row] === fixedBefore[slot],
  )
  const staying = new Set([
    ...rows.map((_, row) => row).filter(row => fixed[row]),
    ...longestIncreasingSubsequence(candidates),
  ])

  if (!keepsSchemaStepByStep(table, rows, order, staying)) {
    tr.replaceWith(
      tableStart,
      tableStart + table.content.size,
      order.map(row => rows[row]),
    )

    return
  }

  let pos = tableStart + table.content.size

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

// Whether the table schema accepts the rows after each delete and each insert of `moveRows`.
// ProseMirror would repair a state it rejects, such as with a filler row, and move the rows after.
function keepsSchemaStepByStep(
  table: PMNode,
  rows: PMNode[],
  order: number[],
  staying: Set<number>,
): boolean {
  const current = rows.map((_, row) => row)
  const fits = () =>
    acceptsChildTypes(
      table,
      current.map(row => rows[row].type),
    )

  for (let row = rows.length - 1; row >= 0; row -= 1) {
    if (!staying.has(row)) {
      current.splice(row, 1)

      if (!fits()) {
        return false
      }
    }
  }

  for (let slot = 0; slot < order.length; slot += 1) {
    if (!staying.has(order[slot])) {
      current.splice(slot, 0, order[slot])

      if (!fits()) {
        return false
      }
    }
  }

  return true
}

/**
 * Keeps the selection where it belongs after the sort. A moved row is deleted and inserted
 * again, which would otherwise put a selection in it next to where the row was.
 *
 * A cursor or text selection moves with its row, so it stays on its text. A text selection
 * that would then hold other text becomes a cursor at its head. A cell selection
 * stays on the same rows and columns, since it marks a range of the table. Moving only its
 * corner cells with their rows would select a different range. When the rows that land in
 * the range cannot fill it exactly, it becomes a cursor in its anchor cell.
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
    const anchor = oldMap.findCell(selection.$anchorCell.pos - tableStart)
    const head = oldMap.findCell(selection.$headCell.pos - tableStart)
    const rect = oldMap.rectBetween(
      selection.$anchorCell.pos - tableStart,
      selection.$headCell.pos - tableStart,
    )
    // Anchor and head go to opposite corners of the selected range. Their own top and left
    // would lose the part of a cell that spans columns past them.
    const anchorAtTop = anchor.top <= head.top
    const anchorAtLeft = anchor.left <= head.left
    const slotAt = (top: boolean, left: boolean) => {
      const row = top ? rect.top : rect.bottom - 1
      const col = left ? rect.left : rect.right - 1

      return newMap.map[row * newMap.width + col]
    }
    const anchorSlot = slotAt(anchorAtTop, anchorAtLeft)
    const headSlot = slotAt(!anchorAtTop, !anchorAtLeft)

    // A short row moved into the range has no cell in some of its slots, and a row with a
    // merged cell can bring one that reaches past the range. A cell selection over either
    // would reach outside the range, so a cursor in the anchor cell takes its place.
    // A row that was in the range before brings nothing new, unless it lands on a corner
    // with no cell there or with a merged cell that reaches past the range. The selection
    // spans its corner cells, so it would widen to columns that were not selected.
    const bringsCellsOutside = () =>
      Array.from({ length: rect.bottom - rect.top }, (_, index) => rect.top + index).some(
        row =>
          (order[row] < rect.top || order[row] >= rect.bottom) &&
          (hasMissingSlot(newMap, rect, row) || hasCellAcrossEdge(newMap, rect, row)),
      )
    const widensAtCorner = () => {
      const corners = newMap.rectBetween(anchorSlot, headSlot)

      return corners.left !== rect.left || corners.right !== rect.right
    }

    if (
      anchorSlot === MISSING_SLOT ||
      headSlot === MISSING_SLOT ||
      bringsCellsOutside() ||
      widensAtCorner()
    ) {
      return TextSelection.near(doc.resolve(move(selection.$anchorCell.pos) + 1))
    }

    return CellSelection.create(doc, tableStart + anchorSlot, tableStart + headSlot)
  }

  if (selection instanceof TextSelection) {
    const moved = TextSelection.create(doc, move(selection.anchor), move(selection.head))

    // Rows that land between its ends would join the selection, and typing would replace them.
    if (!moved.content().eq(selection.content())) {
      return TextSelection.create(doc, moved.head)
    }

    return moved
  }

  if (selection instanceof NodeSelection) {
    return NodeSelection.create(doc, move(selection.from))
  }

  if (selection instanceof AllSelection) {
    return new AllSelection(doc)
  }

  // The sort changes nothing outside the table, so a selection there stays as it is.
  if (selection.to < tableStart || selection.from > tableEnd) {
    return selection.map(doc, StepMap.empty)
  }

  return Selection.near(doc.resolve(move(selection.from)))
}
