const cellIndexes = new WeakMap<Element, number>()

/**
 * finds the position of a cell in its row, reading the row once instead of once per cell
 *
 * @param row - The row element
 * @param cell - The cell element
 * @returns - The index of the cell in the row
 */
function getCellIndex(row: Element, cell: Element): number {
  const cachedIndex = cellIndexes.get(cell)

  // The row can change between parses, so only trust an index that still matches
  if (cachedIndex !== undefined && row.children[cachedIndex] === cell) {
    return cachedIndex
  }

  const cells = Array.from(row.children)

  cells.forEach((rowCell, index) => cellIndexes.set(rowCell, index))

  return cells.indexOf(cell)
}

/**
 * reads the width of the `<col>` element matching a cell's column from the table's `<colgroup>`
 *
 * @param element - The table cell/header DOM element
 * @returns - An array with the column width in pixels or null
 */
function parseColgroupWidth(element: HTMLElement): number[] | null {
  const row = element.parentElement
  const table = element.closest('table')

  if (!row || !table) {
    return null
  }

  const cellIndex = getCellIndex(row, element)
  const width = table.getElementsByTagName('col')[cellIndex]?.getAttribute('width')

  return width ? [parseInt(width, 10)] : null
}

/**
 * Parse the column width/s of a table cell/header from an HTML element.
 * it prefers the `colwidth` attribute and if not-provided falls back to the `width` attribute
 * of the matching `<col>` element in the table's `<colgroup>`.
 *
 * @param element - The table cell/header DOM element
 * @returns - An array of column widths in pixels or null
 */
export function parseColwidth(element: HTMLElement): number[] | null {
  const colwidth = element.getAttribute('colwidth')

  if (colwidth) {
    return colwidth.split(',').map(width => parseInt(width, 10))
  }

  return parseColgroupWidth(element)
}
