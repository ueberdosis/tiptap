import type { Node as PMNode } from '@tiptap/pm/model'
import { TableMap } from '@tiptap/pm/tables'

/**
 * Measures how wide each column of a table lays out when the browser sizes it by its
 * content, as `table-layout: auto` does.
 *
 * A copy of the rendered table is laid out next to it, hidden, without the stored column
 * widths, so the same stylesheet applies and the editor does not see the change. A column
 * gets the widest of its cells that span only that column.
 *
 * @param table - The table node the element renders.
 * @param element - The rendered `<table>` element.
 * @param width - The width to lay the copy out at, in pixels, or `max-content` for the
 *   width the content needs without wrapping.
 * @returns One width per column, in pixels, or `null` when the element does not match the
 *   node, for example while it is being redrawn.
 */
export function measureContentWidths(
  table: PMNode,
  element: HTMLTableElement,
  width: number | 'max-content',
): number[] | null {
  const map = TableMap.get(table)
  const copy = element.cloneNode(true) as HTMLTableElement

  copy.querySelector('colgroup')?.remove()
  copy.style.cssText = `position: absolute; visibility: hidden; table-layout: auto; width: ${
    width === 'max-content' ? width : `${width}px`
  }; min-width: 0`
  element.parentElement?.appendChild(copy)

  try {
    const cells = Array.from(copy.rows).flatMap(row => Array.from(row.cells))
    const positions: number[] = []

    table.forEach((row, rowOffset) => {
      row.forEach((_cell, cellOffset) => positions.push(rowOffset + 1 + cellOffset))
    })

    if (cells.length !== positions.length) {
      return null
    }

    const widths: number[] = Array.from({ length: map.width }, () => 0)

    positions.forEach((cellPos, index) => {
      const { left, right } = map.findCell(cellPos)

      if (right - left === 1) {
        widths[left] = Math.max(widths[left], cells[index].getBoundingClientRect().width)
      }
    })

    return widths
  } finally {
    copy.remove()
  }
}
