import type { Transaction } from '@tiptap/core/pm/state'
import { findTable } from '@tiptap/core/pm/tables'

import { getColumnWidths } from './getColumnWidths.js'
import { getRelativeShares } from './getRelativeShares.js'
import { writeColumnWidths } from './writeColumnWidths.js'

const FULL_WIDTH = 100

/**
 * Makes the table around the selection as wide as its container, at a relative width of
 * 100%. The columns keep their proportions: their stored widths become their shares, and a
 * column without one gets the average.
 *
 * @param tr - The transaction to change.
 * @param apply - Whether to change `tr`, or only check.
 * @returns Whether there is a table and its widths change.
 */
export function fitTableToContainer(tr: Transaction, apply: boolean): boolean {
  const table = findTable(tr.selection.$from)

  if (!table) {
    return false
  }

  const widths = getColumnWidths(table.node)

  if (table.node.attrs.relativeWidth === FULL_WIDTH && widths.every(width => width !== undefined)) {
    return false
  }

  if (apply) {
    const shares = getRelativeShares(widths)
    // Scale by the count of stored widths so the average share is whole and survives rounding.
    // Without any stored width, every share is 1 already.
    const storedCount = widths.filter(width => width !== undefined && width > 0).length
    const scale = storedCount < widths.length ? Math.max(1, storedCount) : 1

    writeColumnWidths(
      tr,
      table.node,
      table.pos,
      shares.map(share => share * scale),
      FULL_WIDTH,
    )
  }

  return true
}
