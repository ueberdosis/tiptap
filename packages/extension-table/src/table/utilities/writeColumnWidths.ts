import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { TableMap } from '@tiptap/pm/tables'

// Writing the widths and checking whether they are stored already share how column widths
// map to the cells that span them.

/**
 * The `colwidth` each cell of a table gets from one width per column, by the cell's position
 * in the table, or `null` when the number of widths does not match the table's columns.
 */
function getCellWidths(table: PMNode, widths: number[]): Map<number, number[]> | null {
  const map = TableMap.get(table)

  if (map.width !== widths.length) {
    return null
  }

  const cellWidths = new Map<number, number[]>()

  new Set(map.map).forEach(cellPos => {
    const { left, right } = map.findCell(cellPos)

    cellWidths.set(cellPos, widths.slice(left, right).map(Math.round))
  })

  return cellWidths
}

/**
 * Stores a width for every column of a table, and the table's own width.
 *
 * Each cell gets the widths of the columns it spans as its `colwidth`, rounded to whole
 * numbers. Nothing is written when the number of widths does not match the table's columns,
 * for example when the table changed through collaboration while its widths were measured.
 *
 * @param tr - The transaction to write in.
 * @param table - The table node, as it is in `tr.doc`.
 * @param tablePos - The position of the table in `tr.doc`.
 * @param widths - One width per column.
 * @param width - The table's width in percent, or `null` for a table as wide as its columns.
 */
export function writeColumnWidths(
  tr: Transaction,
  table: PMNode,
  tablePos: number,
  widths: number[],
  width: number | null,
): void {
  const cellWidths = getCellWidths(table, widths)

  if (!cellWidths) {
    return
  }

  cellWidths.forEach((colwidth, cellPos) => {
    const cell = table.nodeAt(cellPos)

    if (cell) {
      tr.setNodeMarkup(tablePos + 1 + cellPos, null, { ...cell.attrs, colwidth })
    }
  })

  if (width !== table.attrs.width) {
    tr.setNodeAttribute(tablePos, 'width', width)
  }
}

/**
 * Whether a table stores these widths already, as `writeColumnWidths` would write them.
 *
 * @param table - The table node.
 * @param widths - One width per column.
 * @param width - The table's width in percent, or `null` for a table as wide as its columns.
 */
export function storesColumnWidths(table: PMNode, widths: number[], width: number | null): boolean {
  const cellWidths = getCellWidths(table, widths)

  if (!cellWidths || width !== table.attrs.width) {
    return false
  }

  return Array.from(cellWidths).every(([cellPos, colwidth]) => {
    const stored: unknown = table.nodeAt(cellPos)?.attrs.colwidth

    return (
      Array.isArray(stored) &&
      stored.length === colwidth.length &&
      stored.every((value, index) => value === colwidth[index])
    )
  })
}
