import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Transaction } from '@tiptap/core/pm/state'
import { findTable, TableMap } from '@tiptap/core/pm/tables'

import { createLineSelection } from './createLineSelection.js'
import { acceptsChildTypes } from './acceptsChildTypes.js'
import { hasBrokenGrid } from './hasBrokenGrid.js'

/**
 * Inserts a copy of a row or column right after it, with the cells' content and attributes,
 * and selects the copy unless `select` is false.
 *
 * A row with a cell that spans rows, or a column with a cell that spans columns, has no
 * single copy that keeps the table's grid, so it is not duplicated. A cell that spans the
 * other way is copied whole: a column's copy spans the same rows. A table with a broken grid
 * is not duplicated until the editor repairs it.
 *
 * @param tr - The transaction to add the copy to.
 * @param line - The index of the row or the column.
 * @param pos - A position inside the table.
 * @param options - Whether to change `tr` (false only checks), and whether to select the copy.
 * @returns Whether the row or column can be duplicated.
 */
export function duplicateLine(
  tr: Transaction,
  line: { row: number } | { column: number },
  pos: number,
  { apply, select }: { apply: boolean; select: boolean },
): boolean {
  const table = findTable(tr.doc.resolve(pos))

  if (!table) {
    return false
  }

  const map = TableMap.get(table.node)

  if (hasBrokenGrid(map)) {
    return false
  }

  // Rows without cells have no columns, so there are no cells to copy.
  if (map.width === 0) {
    return false
  }

  const isRow = 'row' in line
  const index = isRow ? line.row : line.column
  const count = isRow ? map.height : map.width

  if (!Number.isInteger(index) || index < 0 || index >= count) {
    return false
  }

  const cellPositions = isRow
    ? map.map.slice(index * map.width, (index + 1) * map.width)
    : Array.from({ length: map.height }, (_, row) => map.map[row * map.width + index])

  const spansAcross = cellPositions.some(cellPos => {
    const rect = map.findCell(cellPos)

    return isRow ? rect.bottom - rect.top > 1 : rect.right - rect.left > 1
  })

  if (spansAcross) {
    return false
  }

  if (!acceptsCopy(table.node, map, line)) {
    return false
  }

  if (!apply) {
    return true
  }

  if (isRow) {
    let rowEnd = table.start

    for (let row = 0; row <= index; row += 1) {
      rowEnd += table.node.child(row).nodeSize
    }

    tr.insert(rowEnd, table.node.child(index))
  } else {
    // Bottom to top, so each insert leaves the positions of the cells above it unchanged.
    for (let row = map.height - 1; row >= 0; row -= 1) {
      const cellPos = map.map[row * map.width + index]

      // A cell spanning rows is copied once, from the row it starts in.
      if (map.findCell(cellPos).top !== row) {
        continue
      }

      const cell = table.node.nodeAt(cellPos)

      if (cell) {
        tr.insert(table.start + cellPos + cell.nodeSize, cell)
      }
    }
  }

  if (select) {
    const copy = isRow ? { row: index + 1 } : { column: index + 1 }
    const selection = createLineSelection(tr.doc, copy, table.start)

    if (selection) {
      tr.setSelection(selection)
    }
  }

  return true
}

// Whether the table schema accepts the copied row, or each row schema the copied cell.
function acceptsCopy(table: PMNode, map: TableMap, line: { row: number } | { column: number }) {
  const typesWithCopy = (parent: PMNode, index: number) => {
    const types = Array.from({ length: parent.childCount }, (_, child) => parent.child(child).type)

    types.splice(index + 1, 0, types[index])

    return types
  }

  if ('row' in line) {
    return acceptsChildTypes(table, typesWithCopy(table, line.row))
  }

  return Array.from({ length: map.height }, (_, row) => row).every(row => {
    const cellPos = map.map[row * map.width + line.column]

    // A cell spanning rows is copied once, into the row it starts in.
    if (map.findCell(cellPos).top !== row) {
      return true
    }

    const rowNode = table.child(row)
    const $cell = table.resolve(cellPos)

    return acceptsChildTypes(rowNode, typesWithCopy(rowNode, $cell.index()))
  })
}
