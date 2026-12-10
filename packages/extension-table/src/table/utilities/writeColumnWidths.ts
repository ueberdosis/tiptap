import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { TableMap } from '@tiptap/pm/tables'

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
  const map = TableMap.get(table)

  if (map.width !== widths.length) {
    return
  }

  new Set(map.map).forEach(cellPos => {
    const cell = table.nodeAt(cellPos)

    if (!cell) {
      return
    }

    const { left, right } = map.findCell(cellPos)
    const colwidth = widths.slice(left, right).map(Math.round)

    tr.setNodeMarkup(tablePos + 1 + cellPos, null, { ...cell.attrs, colwidth })
  })

  if (width !== table.attrs.relativeWidth) {
    tr.setNodeAttribute(tablePos, 'relativeWidth', width)
  }
}
