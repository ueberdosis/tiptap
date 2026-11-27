import type { CommandProps } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import { TextSelection } from '@tiptap/pm/state'
import {
  CellSelection,
  cellAround,
  findTable,
  moveTableColumn,
  moveTableRow,
  TableMap,
} from '@tiptap/pm/tables'

import { positionInTable } from './positionInTable.js'
import { runOnCurrentState } from './runOnCurrentState.js'

export type MoveLineOptions = { from: number; to: number; select?: boolean; pos?: number }

/**
 * Moves a row or column with prosemirror-tables, after checking the indexes, which it would
 * throw on. Then it selects the row or column where it landed, or, with `select: false`,
 * keeps a text cursor in the cell it was in.
 *
 * prosemirror-tables moves a row or column together with the ones its merged cells span, and
 * selects the target index, which is not where that group lands. It replaces the whole
 * table, so without help a cursor would stay at its offset and end up in another cell.
 */
export function moveLine(isRow: boolean, { from, to, select = true, pos }: MoveLineOptions) {
  return (props: CommandProps): boolean => {
    const { tr, dispatch } = props
    const tablePos = positionInTable(tr.doc, pos ?? tr.selection.from)
    const table = findTable(tr.doc.resolve(tablePos))

    if (!table) {
      return false
    }

    const map = TableMap.get(table.node)
    const count = isRow ? map.height : map.width
    const isIndex = (index: number) => Number.isInteger(index) && index >= 0 && index < count

    if (!isIndex(from) || !isIndex(to)) {
      return false
    }

    const before = tr.selection
    const move = isRow ? moveTableRow : moveTableColumn
    // A cell of this table, since a text position near `tablePos` can be in a nested table.
    const inTable = CellSelection.create(tr.doc, table.start + map.map[0])
    const moved = runOnCurrentState(
      move({ from, to, select: false, pos: tablePos }),
      inTable,
    )(props)

    if (!moved || !dispatch) {
      return moved
    }

    const origin = lineRange(map, isRow, from)
    const target = lineRange(map, isRow, to)
    const size = origin[1] - origin[0] + 1
    const start = landingIndex(origin, target, size, count)

    if (isRow) {
      keepRowAttributes(tr, table, newIndexOf(origin, start, count))
    }

    const newMap = TableMap.get(tr.doc.nodeAt(table.pos) as PMNode)
    const cellStart = (line: number, across: number) =>
      table.start + newMap.map[isRow ? line * newMap.width + across : across * newMap.width + line]

    if (select) {
      const $first = tr.doc.resolve(cellStart(start, 0))
      const $last = tr.doc.resolve(
        cellStart(start + size - 1, (isRow ? newMap.width : newMap.height) - 1),
      )

      tr.setSelection(
        isRow
          ? CellSelection.rowSelection($first, $last)
          : CellSelection.colSelection($first, $last),
      )

      return true
    }

    if (before instanceof TextSelection) {
      const newIndex = newIndexOf(origin, start, count)

      // A cell keeps its content when it moves, so a position keeps its offset in the cell.
      const follow = (pos: number) => {
        const $cell = cellAround(before.$anchor.doc.resolve(pos))

        if (!$cell || $cell.start(-1) !== table.start) {
          return pos
        }

        const rect = map.findCell($cell.pos - table.start)
        const line = newIndex(isRow ? rect.top : rect.left)

        return cellStart(line, isRow ? rect.left : rect.top) + pos - $cell.pos
      }

      tr.setSelection(TextSelection.create(tr.doc, follow(before.anchor), follow(before.head)))
    }

    return true
  }
}

/**
 * Gives each moved row back its own attributes, such as its height. prosemirror-tables
 * rebuilds the table from the rows at their old indexes, so without this a row's attributes
 * stay at the index and go to whichever row lands there. Cells keep theirs, since they move.
 */
function keepRowAttributes(
  tr: CommandProps['tr'],
  table: { node: PMNode; pos: number; start: number },
  newIndex: (index: number) => number,
) {
  const moved = tr.doc.nodeAt(table.pos)

  if (!moved) {
    return
  }

  const rowStarts: number[] = []

  moved.forEach((_row, offset) => rowStarts.push(table.start + offset))

  // Attributes do not change the size of a row, so the positions stay valid.
  table.node.forEach((row, _offset, index) => {
    const rowPos = rowStarts[newIndex(index)]
    const landed = tr.doc.nodeAt(rowPos)

    if (landed && landed.attrs !== row.attrs) {
      tr.setNodeMarkup(rowPos, null, row.attrs)
    }
  })
}

// The index each row or column has after the group at `origin` moved to `start`.
function newIndexOf(origin: [number, number], start: number, count: number) {
  const order = Array.from({ length: count }, (_, index) => index)
  const moved = order.splice(origin[0], origin[1] - origin[0] + 1)

  order.splice(start, 0, ...moved)

  return (index: number) => order.indexOf(index)
}

// The rows or columns that move together with `index`, because merged cells span them.
function lineRange(map: TableMap, isRow: boolean, index: number): [number, number] {
  let range: [number, number] = [index, index]
  let grown = true

  while (grown) {
    grown = false

    for (let line = range[0]; line <= range[1]; line += 1) {
      for (let across = 0; across < (isRow ? map.width : map.height); across += 1) {
        const rect = map.findCell(
          map.map[isRow ? line * map.width + across : across * map.width + line],
        )
        const start = isRow ? rect.top : rect.left
        const end = (isRow ? rect.bottom : rect.right) - 1

        if (start < range[0] || end > range[1]) {
          range = [Math.min(range[0], start), Math.max(range[1], end)]
          grown = true
        }
      }
    }
  }

  return range
}

// Where prosemirror-tables puts the moved group, the same arithmetic as its
// `moveRowInArrayOfRows`, so the selection lands on it.
function landingIndex(
  origin: [number, number],
  target: [number, number],
  size: number,
  count: number,
): number {
  const index = origin[0] > target[0] ? target[0] : target[1] - (size % 2 === 0 ? 1 : 0)

  return Math.min(Math.max(index, 0), count - size)
}
