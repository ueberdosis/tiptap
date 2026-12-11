const FULL_WIDTH = 100
const SMALLEST_PERCENT = 0.1

export type RelativeResize = {
  /** The rendered width of each column, in pixels, when the drag started. */
  widths: number[]
  /** The column whose right border is dragged. */
  column: number
  /** How far the border moved, in pixels. */
  delta: number
  /** The narrowest a column may get, in pixels. */
  minWidth: number
  /** The table's width in percent of its container when the drag started. */
  width: number
  /** The rendered width of the table's container, in pixels. */
  containerWidth: number
}

/**
 * Computes the column widths and the table width after dragging a column border in a table
 * with a relative width.
 *
 * An inner border moves width between the column and its right neighbour, so the table
 * keeps its width. The last column's border changes the table's width instead, up to the
 * width of the container.
 *
 * @returns The new pixel width of each column and the table's new width in percent.
 */
export function resizeRelativeColumns({
  widths,
  column,
  delta,
  minWidth,
  width,
  containerWidth,
}: RelativeResize): { widths: number[]; width: number } {
  const next = widths.slice()

  if (column === widths.length - 1) {
    const total = sum(widths)

    // The last border stops at the container's edge. A table already wider only shrinks.
    // A table held at its minimum renders wider than its percentage, so both widths count.
    const room = Math.max(
      0,
      Math.min(((FULL_WIDTH - width) / 100) * containerWidth, containerWidth - total),
    )

    // A column already narrower than the minimum may stay so, but never grows past the room.
    const lowest = Math.min(minWidth, widths[column])

    next[column] = Math.max(lowest, widths[column] + Math.min(delta, room))

    // Scale the percentage with the rendered width. A growing table follows the pointer,
    // also from its minimum.
    const scaled = (width * sum(next)) / total
    const rendered = (sum(next) / containerWidth) * 100
    const percent = delta > 0 ? Math.max(scaled, rendered) : scaled

    // Zero or less would turn the table back to fixed widths.
    return { widths: next, width: Math.max(roundPercent(percent), SMALLEST_PERCENT) }
  }

  const pair = widths[column] + widths[column + 1]

  // A column already narrower than the minimum, from stored proportions, may stay so.
  // It neither jumps to the minimum nor pushes its neighbour below zero.
  const leftMin = Math.min(minWidth, widths[column])
  const rightMin = Math.min(minWidth, widths[column + 1])

  next[column] = Math.min(Math.max(widths[column] + delta, leftMin), pair - rightMin)
  next[column + 1] = pair - next[column]

  return { widths: next, width }
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

// A tenth of a percent is finer than a pixel in any container narrower than 1000px.
function roundPercent(percent: number): number {
  return Math.round(percent * 10) / 10
}
