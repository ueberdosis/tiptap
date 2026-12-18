import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Transaction } from '@tiptap/core/pm/state'
import { TableMap } from '@tiptap/core/pm/tables'

import { removePercentWidth } from './removePercentWidth.js'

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
 *   A fixed table also loses a percentage `width` in its `style` attribute.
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

  const seen = new Set<number>()

  // One pass over the map, since `findCell()` would scan it again for every cell. A cell's
  // first slot in the map is its top left one.
  map.map.forEach((cellPos, index) => {
    const cell = seen.has(cellPos) ? null : table.nodeAt(cellPos)

    seen.add(cellPos)

    if (!cell) {
      return
    }

    const left = index % map.width
    const right = Math.min(left + (cell.attrs.colspan ?? 1), map.width)
    const colwidth = widths.slice(left, right).map(Math.round)

    tr.setNodeMarkup(tablePos + 1 + cellPos, null, { ...cell.attrs, colwidth })
  })

  if (width !== table.attrs.relativeWidth) {
    tr.setNodeAttribute(tablePos, 'relativeWidth', width)
  }

  // An extension that keeps the table's `style` may hold the percentage it was parsed from.
  const { style } = table.attrs

  if (width === null && typeof style === 'string') {
    const fixedStyle = removePercentWidth(style)

    if (fixedStyle !== style) {
      tr.setNodeAttribute(tablePos, 'style', fixedStyle)
    }
  }
}
