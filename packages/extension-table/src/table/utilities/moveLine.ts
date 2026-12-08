import type { CommandProps } from '@tiptap/core'
import type { Node as PMNode, ResolvedPos } from '@tiptap/pm/model'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import { CellSelection, findTable, TableMap } from '@tiptap/pm/tables'

import type { TableMoveOptions } from '../table.js'
import { moveTableLines } from './moveTableLines.js'
import { positionInTable } from './positionInTable.js'
import { replaceMovedLines } from './replaceMovedLines.js'

/**
 * Moves a row or column together with the ones its merged cells span, then selects them
 * where they landed, or, with `select: false`, keeps a text, node or cell selection on the
 * cells or the row it was in. Other selections are mapped through the steps of the move.
 *
 * Only the moved rows, or the cells of the moved columns, are deleted and inserted again, so
 * without help a cursor in them would end up next to where they were.
 */
export function moveLine(isRow: boolean, { from, to, select = true, pos }: TableMoveOptions) {
  return (props: CommandProps): boolean => {
    const { tr, dispatch } = props
    const tablePos = positionInTable(tr, pos)
    const table = tablePos === null ? undefined : findTable(tr.doc.resolve(tablePos))

    if (tablePos === null || !table) {
      return false
    }

    const map = TableMap.get(table.node)

    // A broken table has no grid to move lines in, until the editor repairs it. Column widths
    // that do not match the cells do not break the grid.
    if (map.problems?.some(problem => problem.type !== 'colwidth mismatch')) {
      return false
    }

    // Rows without cells have no columns, so nothing can move.
    if (map.width === 0) {
      return false
    }

    const count = isRow ? map.height : map.width
    const isIndex = (index: number) => Number.isInteger(index) && index >= 0 && index < count

    if (!isIndex(from) || !isIndex(to)) {
      return false
    }

    const origin = lineRange(map, isRow, from)

    if (to >= origin[0] && to <= origin[1]) {
      return false
    }

    const target = lineRange(map, isRow, to)
    const size = origin[1] - origin[0] + 1
    const start = landingIndex(origin, target, size)
    const movedTable = moveTableLines(table.node, isRow, origin, start)

    if (!movedTable || !dispatch) {
      return !!movedTable
    }

    const before = tr.selection
    const newIndex = newIndexOf(origin, start, count)

    replaceMovedLines(tr, table, movedTable, isRow, origin, start, newIndex)

    const newTable = tr.doc.nodeAt(table.pos) as PMNode
    const newMap = TableMap.get(newTable)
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

    const rowStart = (row: number) => {
      let rowPos = table.start

      for (let index = 0; index < row; index += 1) {
        rowPos += newTable.child(index).nodeSize
      }

      return rowPos
    }

    // A cell keeps its content when it moves, so a position keeps its offset in the cell. A
    // position right before a row, where a selected row starts, follows that row. The table
    // keeps its size, so a position outside it stays where it was.
    const follow = (pos: number) => {
      const $pos = before.$anchor.doc.resolve(pos)

      if (isBeforeRow($pos, table)) {
        const row = $pos.index()

        return rowStart(isRow ? newIndex(row) : row)
      }

      const cellPos = outerCellAt($pos, table)

      if (cellPos === null) {
        return pos
      }

      const rect = map.findCell(cellPos - table.start)
      const line = newIndex(isRow ? rect.top : rect.left)

      return cellStart(line, isRow ? rect.left : rect.top) + pos - cellPos
    }

    if (before instanceof CellSelection) {
      tr.setSelection(
        CellSelection.create(tr.doc, follow(before.$anchorCell.pos), follow(before.$headCell.pos)),
      )
    } else if (before instanceof NodeSelection) {
      tr.setSelection(NodeSelection.create(tr.doc, follow(before.from)))
    } else if (before instanceof TextSelection) {
      tr.setSelection(TextSelection.create(tr.doc, follow(before.anchor), follow(before.head)))
    }

    return true
  }
}

// Whether `$pos` is right before a row of `table`.
function isBeforeRow($pos: ResolvedPos, table: { depth: number; start: number }): boolean {
  return $pos.depth === table.depth && $pos.start() === table.start && !!$pos.nodeAfter
}

/**
 * The position of the cell of `table` around or right after `$pos`, or `null` when `$pos` is
 * not in one. A position in a nested table counts for the cell of `table` that holds it.
 */
function outerCellAt($pos: ResolvedPos, table: { depth: number; start: number }): number | null {
  if ($pos.depth <= table.depth || $pos.start(table.depth) !== table.start) {
    return null
  }

  if ($pos.depth >= table.depth + 2) {
    return $pos.before(table.depth + 2)
  }

  return $pos.nodeAfter ? $pos.pos : null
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

// Where the moved group starts after the move: on the target's first row or column when it
// moves up or left, and right after the target's last one when it moves down or right. Both
// are edges of the target's span, so the group never lands inside a merged cell.
function landingIndex(origin: [number, number], target: [number, number], size: number): number {
  return origin[0] > target[0] ? target[0] : target[1] - size + 1
}
