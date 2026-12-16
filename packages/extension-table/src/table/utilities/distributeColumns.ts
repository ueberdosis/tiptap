import type { Transaction } from '@tiptap/core/pm/state'
import { findTable } from '@tiptap/core/pm/tables'

import { getColumnWidths } from './getColumnWidths.js'
import { getRelativeShares } from './getRelativeShares.js'
import { getRelativeWidth } from './getRelativeWidth.js'
import { writeColumnWidths } from './writeColumnWidths.js'

/**
 * Gives every column of the table around the selection the same width, and keeps the
 * table's width. In a table with a relative width the columns get equal shares, in any other
 * table equal pixel widths that add up to the same total. A column without a stored width
 * counts as the average of the others in a table with a relative width, and as
 * `defaultCellMinWidth` in any other table, as it renders.
 *
 * A table without any stored column width is left alone. In a table with a relative width
 * its columns are equal already. In any other table they are laid out by the browser, and
 * the total width they add up to is not known without measuring.
 *
 * @param tr - The transaction to change.
 * @param apply - Whether to change `tr`, or only check.
 * @param defaultCellMinWidth - The width a pixel column without a stored width renders at.
 * @returns Whether there is a table and its column widths change.
 */
export function distributeColumns(
  tr: Transaction,
  apply: boolean,
  defaultCellMinWidth: number,
): boolean {
  const table = findTable(tr.selection.$from)

  if (!table) {
    return false
  }

  const stored = getColumnWidths(table.node)

  if (stored.every(width => width === undefined)) {
    return false
  }

  const widths =
    getRelativeWidth(table.node) === null
      ? stored.map(width => (width !== undefined && width > 0 ? width : defaultCellMinWidth))
      : getRelativeShares(stored)
  const equal = Math.round(widths.reduce((total, width) => total + width, 0) / widths.length)

  if (stored.every(width => width === equal)) {
    return false
  }

  if (apply) {
    writeColumnWidths(
      tr,
      table.node,
      table.pos,
      widths.map(() => equal),
      table.node.attrs.relativeWidth,
    )
  }

  return true
}
