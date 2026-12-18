import type { Node as PMNode } from '@tiptap/core/pm/model'
import { CellSelection, findTable, TableMap } from '@tiptap/core/pm/tables'

import { hasBrokenGrid } from './hasBrokenGrid.js'
import { lineRange } from './lineRange.js'

/**
 * Creates a selection of a whole row or column of the table around a position, grown to the
 * rows or columns its merged cells span.
 *
 * @param doc - The document.
 * @param line - The index of the row or the column.
 * @param pos - A position inside the table.
 * @returns The selection, or `null` when there is no table, no such row or column, no cell,
 * or a broken grid.
 */
export function createLineSelection(
  doc: PMNode,
  line: { row: number } | { column: number },
  pos: number,
): CellSelection | null {
  const table = findTable(doc.resolve(pos))

  if (!table) {
    return null
  }

  const map = TableMap.get(table.node)
  const isRow = 'row' in line
  const index = isRow ? line.row : line.column

  if (!Number.isInteger(index) || index < 0 || index >= (isRow ? map.height : map.width)) {
    return null
  }

  // Rows without cells give a valid row index but no cell to select.
  if (map.width === 0) {
    return null
  }

  // Missing cells have no position to select.
  if (hasBrokenGrid(map)) {
    return null
  }

  // A cell selection drops cells that stick out of its rectangle, so it covers their whole span.
  const [from, to] = lineRange(map, isRow, index)
  const first = isRow ? from * map.width : from
  const last = isRow ? (to + 1) * map.width - 1 : (map.height - 1) * map.width + to
  const $first = doc.resolve(table.start + map.map[first])
  const $last = doc.resolve(table.start + map.map[last])

  return isRow
    ? CellSelection.rowSelection($first, $last)
    : CellSelection.colSelection($first, $last)
}
