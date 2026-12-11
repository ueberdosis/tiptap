// Laying out the copy and reading its columns are one measurement in two steps.

/**
 * Finds the column each cell of a table element starts in, from the element's own rows,
 * `colspan` and `rowspan`.
 */
function getCellColumns(element: HTMLTableElement): Map<HTMLTableCellElement, number> {
  const columns = new Map<HTMLTableCellElement, number>()
  const taken: boolean[][] = []

  Array.from(element.rows).forEach((row, rowIndex) => {
    let column = 0

    Array.from(row.cells).forEach(cell => {
      while (taken[rowIndex]?.[column]) {
        column += 1
      }

      columns.set(cell, column)

      for (let spannedRow = rowIndex; spannedRow < rowIndex + cell.rowSpan; spannedRow += 1) {
        taken[spannedRow] ??= []

        for (let spanned = column; spanned < column + cell.colSpan; spanned += 1) {
          taken[spannedRow][spanned] = true
        }
      }

      column += cell.colSpan
    })
  })

  return columns
}

/**
 * Measures how wide each cell's content is at its narrowest and without wrapping.
 *
 * Copies of the cells are laid out next to the table, hidden, side by side in one row, so
 * the same stylesheet applies. Laid out at `max-content`, a column is as wide as its content
 * without wrapping. Laid out at no width, it is as wide as its widest word. The caller keeps
 * the editor from reading the copy as a change.
 *
 * Because the copies share one row, a style that depends on a cell's row or position, such
 * as `tr:first-child td` or `td:nth-child(2)`, does not apply to them. The copies are deep
 * clones without `id` attributes, so an `<iframe>` or `<video>` in a cell loads again
 * for the measurement.
 *
 * @param element - The rendered `<table>` element.
 * @param cells - The cells to measure, all inside `element`.
 * @returns The narrowest and the unwrapped width of each cell, in pixels, in the order given.
 */
export function measureCellContentWidths(
  element: HTMLTableElement,
  cells: HTMLTableCellElement[],
): Array<{ min: number; max: number }> {
  const copy = element.cloneNode(false) as HTMLTableElement
  const row = copy.appendChild(element.ownerDocument.createElement('tbody')).insertRow()
  const copies = cells.map(cell => {
    const clone = cell.cloneNode(true) as HTMLTableCellElement

    // Two elements with the same id would break whatever looks one up while the copy exists.
    clone.removeAttribute('id')
    clone.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
    clone.colSpan = 1
    clone.rowSpan = 1
    row.appendChild(clone)

    return clone
  })
  // Keeps the table's own style, so the cells still get its padding and borders.
  const layOut = (width: string) => {
    const layout = {
      position: 'absolute',
      visibility: 'hidden',
      'table-layout': 'auto',
      width,
      'min-width': '0',
      'max-width': 'none',
    }

    Object.entries(layout).forEach(([name, value]) =>
      copy.style.setProperty(name, value, 'important'),
    )
  }

  layOut('max-content')
  element.parentElement?.appendChild(copy)

  try {
    // Widths in the editor's own pixels, also where an ancestor scales it.
    const rendered = copy.getBoundingClientRect().width
    const scale = copy.offsetWidth > 0 && rendered > 0 ? rendered / copy.offsetWidth : 1
    const widthOf = (clone: HTMLTableCellElement) => clone.getBoundingClientRect().width / scale
    const max = copies.map(widthOf)

    layOut('0px')

    return copies.map((clone, index) => ({ min: widthOf(clone), max: max[index] }))
  } finally {
    copy.remove()
  }
}

/**
 * Widens the columns a cell spans where the cell is wider than they are together, in
 * proportion to their widths, or evenly where they have none.
 */
function spreadOver(
  widths: Array<number | undefined>,
  column: number,
  colSpan: number,
  needed: number,
) {
  const spanned = Array.from({ length: colSpan }, (_, index) => column + index)
  const total = spanned.reduce((sum, index) => sum + (widths[index] ?? 0), 0)

  if (needed <= total) {
    return
  }

  spanned.forEach(index => {
    const share = total > 0 ? (widths[index] ?? 0) / total : 1 / colSpan

    widths[index] = (widths[index] ?? 0) + (needed - total) * share
  })
}

/**
 * Measures the content widths of the columns of a rendered table, as a browser lays the
 * table out: each column is as wide as the widest of its cells, and a cell that spans
 * several columns widens them where it is wider than they are together.
 *
 * @param element - The rendered `<table>` element.
 * @returns The narrowest and the unwrapped width of each column, `undefined` for a column
 *   no cell gives a width.
 */
export function measureColumnContentWidths(element: HTMLTableElement): {
  min: Array<number | undefined>
  max: Array<number | undefined>
} {
  const columns = getCellColumns(element)
  const cells = [...columns.keys()]
  const widths = measureCellContentWidths(element, cells)
  const columnCount = Math.max(0, ...[...columns].map(([cell, column]) => column + cell.colSpan))
  const min: Array<number | undefined> = Array.from({ length: columnCount }, () => undefined)
  const max: Array<number | undefined> = Array.from({ length: columnCount }, () => undefined)
  const measured = cells.map((cell, index) => ({
    cell,
    column: columns.get(cell) ?? 0,
    ...widths[index],
  }))

  measured
    .filter(({ cell }) => cell.colSpan === 1)
    .forEach(({ column, min: narrowest, max: widest }) => {
      min[column] = Math.max(min[column] ?? 0, narrowest)
      max[column] = Math.max(max[column] ?? 0, widest)
    })

  // The narrower spans first, so a wide one spreads over what they left.
  measured
    .filter(({ cell }) => cell.colSpan > 1)
    .sort((left, right) => left.cell.colSpan - right.cell.colSpan)
    .forEach(({ cell, column, min: narrowest, max: widest }) => {
      spreadOver(min, column, cell.colSpan, narrowest)
      spreadOver(max, column, cell.colSpan, widest)
    })

  return { min, max }
}
