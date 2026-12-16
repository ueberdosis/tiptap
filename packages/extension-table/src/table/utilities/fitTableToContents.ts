import type { Transaction } from '@tiptap/core/pm/state'
import { findTable, TableMap } from '@tiptap/core/pm/tables'
import type { EditorView } from '@tiptap/core/pm/view'

import { columnWidthsToFit } from './columnWidthsToFit.js'
import type { MeasureTableColumns } from './measureTableColumns.js'
import { writeColumnWidths } from './writeColumnWidths.js'

const FULL_WIDTH = 100

/**
 * Makes each column of the table around the selection as wide as its content needs,
 * measured in the browser and stored as the columns' widths.
 *
 * A table whose content fits its container gets those widths in pixels and no table width.
 * A wider one gets a relative width of 100%, and the widths the browser would give its
 * columns at that width, so the content wraps at the container's edge. In a container
 * narrower than the columns' longest words, the columns get the widths of those words as
 * their shares: the table stays inside the container, and the longest words overflow their
 * cells. See `columnWidthsToFit`.
 *
 * @param tr - The transaction to change.
 * @param view - The editor view, to measure the rendered table.
 * @param measureColumns - Measures the content widths of the table's columns.
 * @param minWidth - The narrowest a column may get, in pixels.
 * @param apply - Whether to change `tr`, or only check. A check measures no columns, so it
 *   stays cheap, and is true also when the widths would not change.
 * @returns Whether there is a table whose columns can be measured.
 */
export function fitTableToContents(
  tr: Transaction,
  view: EditorView,
  measureColumns: MeasureTableColumns,
  minWidth: number,
  apply: boolean,
): boolean {
  const table = findTable(tr.selection.$from)

  if (!table) {
    return false
  }

  // Measured in the view, which shows the document before this transaction's steps.
  const renderedPos = tr.mapping.invert().map(table.pos)
  const measurement = measureColumns(view, renderedPos, { measure: apply })

  if (!measurement || !measurement.containerWidth) {
    return false
  }

  if (!apply) {
    return true
  }

  // A measurement of other columns than the node's, such as while the table is redrawn.
  const { width: columnCount } = TableMap.get(table.node)

  if (measurement.min.length !== columnCount || measurement.max.length !== columnCount) {
    return false
  }

  const { widths, fits } = columnWidthsToFit(measurement, minWidth)

  writeColumnWidths(tr, table.node, table.pos, widths, fits ? null : FULL_WIDTH)

  return true
}
