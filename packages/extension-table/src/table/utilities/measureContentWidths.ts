// Laying out the copy and reading its columns are one measurement in two steps.
import type { Node as PMNode } from '@tiptap/pm/model'
import { TableMap } from '@tiptap/pm/tables'

/**
 * Finds the column each cell of a table element starts in, from the element's own rows,
 * `colspan` and `rowspan`. The cells are not matched to the table node, so a table drawn in
 * parts, with rows repeated or split, can be measured too.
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
 * Measures how wide each column of a table lays out when the browser sizes it by its
 * content, as `table-layout: auto` does.
 *
 * A copy of the rendered table is laid out next to it, hidden, without the stored column
 * widths, so the same stylesheet applies and the editor does not see the change. When the
 * table is drawn in several elements, such as one per page, the copy holds the rows of all of
 * them, so the columns are sized as one table. A column gets the widest of its cells that
 * span only that column.
 *
 * @param table - The table node the elements render.
 * @param elements - The rendered `<table>` elements, in order.
 * @param width - The width to lay the copy out at, in pixels, or `max-content` for the
 *   width the content needs without wrapping.
 * @returns One width per column, in pixels, or `null` when there is no element or the
 *   elements have more columns than the node, for example while they are being redrawn.
 */
export function measureContentWidths(
  table: PMNode,
  elements: HTMLTableElement[],
  width: number | 'max-content',
): number[] | null {
  const [first] = elements

  if (!first) {
    return null
  }

  const copy = first.cloneNode(false) as HTMLTableElement
  const body = copy.appendChild(document.createElement('tbody'))

  elements.forEach(element => {
    Array.from(element.rows).forEach(row => body.appendChild(row.cloneNode(true)))
  })

  copy.style.cssText = `position: absolute; visibility: hidden; table-layout: auto; width: ${
    width === 'max-content' ? width : `${width}px`
  }; min-width: 0`
  first.parentElement?.appendChild(copy)

  try {
    const { width: columnCount } = TableMap.get(table)
    const widths: number[] = Array.from({ length: columnCount }, () => 0)

    for (const [cell, column] of getCellColumns(copy)) {
      if (column + cell.colSpan > columnCount) {
        return null
      }

      if (cell.colSpan === 1) {
        widths[column] = Math.max(widths[column], cell.getBoundingClientRect().width)
      }
    }

    return widths
  } finally {
    copy.remove()
  }
}
