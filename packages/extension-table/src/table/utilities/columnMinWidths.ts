/**
 * The two minimum widths of a table's columns, in pixels.
 */
export type ColumnMinWidths = {
  /** The narrowest a column can be resized to. A stored width below it renders at it. */
  cellMinWidth: number
  /** The minimum width of a column without a stored width, such as in a new table. */
  defaultCellMinWidth: number
}

/**
 * Accepts a single minimum width, used for both, or both minimum widths.
 */
export function toColumnMinWidths(minWidths: number | ColumnMinWidths): ColumnMinWidths {
  if (typeof minWidths === 'number') {
    return { cellMinWidth: minWidths, defaultCellMinWidth: minWidths }
  }

  return minWidths
}
