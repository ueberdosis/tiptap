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
   * `undefined` for a column no cell gives a width.
   */
  min: Array<number | undefined>
  /** The width each column's content needs without wrapping, `undefined` as in `min`. */
  max: Array<number | undefined>
}

/**
 * Computes the column widths that fit a table to its contents, from the content widths of
 * its columns.
 *
 * Every width is rounded up, gets a pixel more and is at least `minWidth`. A table whose
 * columns fit the container at those widths gets them at the width their content needs. A
 * wider table is shared out as the browser lays out a table of that width: every column
 * gets its narrowest width, and the rest of the container goes to the columns in proportion
 * to how much wider their content is than that. In a container narrower than the narrowest
 * columns, they keep their narrowest widths, which a relative width of 100% then shares out
 * to the container: the table stays inside it, and the longest words overflow their cells.
 * A column without a width gets the average.
 *
 * @param measurement - The content widths of the columns and the container's width.
 * @param minWidth - The narrowest a column may get, in pixels.
 * @returns The width of each column in whole pixels, and whether the table fits: whether
 *   these widths add up to no more than the container. A table that does not fit is meant
 *   to be stored at a relative width of 100%, with the widths as shares.
 */
export function columnWidthsToFit(
  { containerWidth, min, max }: TableColumnMeasurement,
  minWidth: number,
): { widths: number[]; fits: boolean } {
  // Rounded up and given a pixel more: stored widths are whole pixels, and a column a
  // fraction narrower than its content wraps its last letter onto a new line.
  const toStored = (laidOut: Array<number | undefined>) =>
    getRelativeShares(laidOut.map(width => width || undefined)).map(width =>
      Math.max(minWidth, Math.ceil(width) + WRAP_ALLOWANCE),
    )
  const sum = (widths: Array<number | undefined>) =>
    widths.reduce<number>((total, width) => total + (width ?? 0), 0)

  // Whether the table fits is decided on the widths that are stored, not on the measured ones.
  const unwrapped = toStored(max)

  if (sum(unwrapped) <= containerWidth) {
    return { widths: unwrapped, fits: true }
  }

  const totalMin = sum(min)
  const spare = containerWidth - totalMin
  const growth = sum(max) - totalMin

  const laidOut = max.map((widest, column) => {
    const narrowest = min[column] ?? widest

    if (widest === undefined || narrowest === undefined) {
      return undefined
    }

    // A container narrower than the narrowest columns: they keep their narrowest widths as
    // shares of the container, so in a fixed table layout the widest words overflow their cells.
    return spare <= 0 || growth <= 0
      ? narrowest
      : narrowest + ((widest - narrowest) * spare) / growth
  })

  return { widths: toStored(laidOut), fits: false }
}
