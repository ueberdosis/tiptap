/**
 * The share of each column in a table with a relative width, from the stored widths.
 *
 * A column without a stored width, such as one just inserted, counts as the average of the
 * columns that have one. Counting it as a minimum would make a new column a sliver next to
 * columns whose widths were measured in a wide editor. Without any stored width, the
 * columns share the table equally. A width that is not a positive number, such as one from
 * pasted HTML, counts as missing.
 *
 * @param widths - The stored width of each column, `undefined` where there is none.
 * @returns One width per column, in the same unit as the stored ones.
 */
export function getRelativeShares(widths: Array<number | undefined>): number[] {
  const stored = widths.filter(isShare)
  const average = stored.length
    ? stored.reduce((total, width) => total + width, 0) / stored.length
    : 1

  return widths.map(width => (isShare(width) ? width : average))
}

function isShare(width: number | undefined): width is number {
  return typeof width === 'number' && Number.isFinite(width) && width > 0
}
