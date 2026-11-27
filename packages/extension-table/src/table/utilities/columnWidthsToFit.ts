import { getRelativeShares } from './getRelativeShares.js'

// Covers the share of a collapsed border a column's measured width can miss.
const WRAP_ALLOWANCE = 1

/**
 * The content widths of a table's columns, in pixels, as `fitTableToContents` fits them.
 */
export type TableColumnMeasurement = {
  /** The width the table's container gives its content. */
  containerWidth: number
  /**
   * The narrowest each column can get without its content overflowing: its widest word.
   * `undefined` for a column without a cell of its own, only cells that span it with others.
   */
  min: Array<number | undefined>
  /** The width each column's content needs without wrapping, `undefined` as in `min`. */
  max: Array<number | undefined>
}

/**
 * Computes the column widths that fit a table to its contents, from the content widths of
 * its columns.
 *
 * A table whose columns fit the container gets them at the width their content needs. A
 * wider table is shared out as the browser lays out a table of that width: every column
 * gets its narrowest width, and the rest of the container goes to the columns in proportion
 * to how much wider their content is than that. A column without a width of its own gets
 * the average.
 *
 * @param measurement - The content widths of the columns and the container's width.
 * @param minWidth - The narrowest a column may get, in pixels.
 * @returns The width of each column in whole pixels, and whether the table fits.
 */
export function columnWidthsToFit(
  { containerWidth, min, max }: TableColumnMeasurement,
  minWidth: number,
): { widths: number[]; fits: boolean } {
  const sum = (widths: Array<number | undefined>) =>
    widths.reduce<number>((total, width) => total + (width ?? 0), 0)
  const totalMax = sum(max)
  const totalMin = sum(min)
  const fits = totalMax <= containerWidth
  const spare = containerWidth - totalMin
  const growth = totalMax - totalMin

  const laidOut = max.map((widest, column) => {
    const narrowest = min[column] ?? widest

    if (widest === undefined || narrowest === undefined) {
      return undefined
    }

    if (fits) {
      return widest
    }

    // A container narrower than the narrowest columns: the table overflows it, as in a browser.
    return spare <= 0 || growth <= 0
      ? narrowest
      : narrowest + ((widest - narrowest) * spare) / growth
  })

  // Rounded up and given a pixel more: stored widths are whole pixels, and a column a
  // fraction narrower than its content wraps its last letter onto a new line.
  const widths = getRelativeShares(laidOut.map(width => width || undefined)).map(width =>
    Math.max(minWidth, Math.ceil(width) + WRAP_ALLOWANCE),
  )

  return { widths, fits }
}
