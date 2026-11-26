import type { Transaction } from '@tiptap/pm/state'
import { findTable } from '@tiptap/pm/tables'
import type { EditorView } from '@tiptap/pm/view'

import type { FindTableElements } from './findTableElements.js'
import { getContentWidth } from './getContentWidth.js'
import { getRelativeShares } from './getRelativeShares.js'
import { measureContentWidths } from './measureContentWidths.js'
import { writeColumnWidths } from './writeColumnWidths.js'

const FULL_WIDTH = 100

// Covers the share of a collapsed border a column's measured width can miss.
const WRAP_ALLOWANCE = 1

/**
 * Makes each column of the table around the selection as wide as its content needs, measured
 * once in the browser and stored as the columns' widths.
 *
 * A table whose content fits its container gets those widths in pixels and no table width.
 * A wider one gets a relative width of 100%, and the widths the browser gives its columns at
 * that width, so the content wraps at the container's edge. A column without a cell of its
 * own, only cells that span it with others, gets the average.
 *
 * @param tr - The transaction to change.
 * @param view - The editor view, to measure the rendered table.
 * @param findElements - Finds the elements the table is drawn in.
 * @param minWidth - The narrowest a column may get, in pixels.
 * @param apply - Whether to change `tr`, or only check.
 * @returns Whether there is a rendered table to fit.
 */
export function fitTableToContents(
  tr: Transaction,
  view: EditorView,
  findElements: FindTableElements,
  minWidth: number,
  apply: boolean,
): boolean {
  const table = findTable(tr.selection.$from)

  if (!table) {
    return false
  }

  // Measured in the view, which shows the document before this transaction's steps.
  const renderedPos = tr.mapping.invert().map(table.pos)
  const elements = findElements(view, renderedPos)
  const container = elements[0]?.parentElement
  const containerWidth = container ? getContentWidth(container) : 0

  if (!containerWidth) {
    return false
  }

  if (!apply) {
    return true
  }

  const natural = measureContentWidths(table.node, elements, 'max-content')

  if (!natural) {
    return false
  }

  const fits = natural.reduce((total, width) => total + width, 0) <= containerWidth
  const measured = fits ? natural : measureContentWidths(table.node, elements, containerWidth)

  if (!measured) {
    return false
  }

  // Rounded up and given a pixel more: stored widths are whole pixels, and a column a
  // fraction narrower than its content wraps its last letter onto a new line.
  const widths = getRelativeShares(measured.map(width => width || undefined)).map(width =>
    Math.max(minWidth, Math.ceil(width) + WRAP_ALLOWANCE),
  )

  writeColumnWidths(tr, table.node, table.pos, widths, fits ? null : FULL_WIDTH)

  return true
}
