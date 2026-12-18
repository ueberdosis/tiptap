import type { TableMap } from '@tiptap/core/pm/tables'

/**
 * The first and last row, or column, of the block around `index` that no merged cell crosses.
 * It holds every row or column that a cell in the block spans.
 */
export function lineRange(map: TableMap, isRow: boolean, index: number): [number, number] {
  let range: [number, number] = [index, index]
  let grown = true

  while (grown) {
    grown = false

    for (let line = range[0]; line <= range[1]; line += 1) {
      for (let across = 0; across < (isRow ? map.width : map.height); across += 1) {
        const rect = map.findCell(
          map.map[isRow ? line * map.width + across : across * map.width + line],
        )
        const start = isRow ? rect.top : rect.left
        const end = (isRow ? rect.bottom : rect.right) - 1

        if (start < range[0] || end > range[1]) {
          range = [Math.min(range[0], start), Math.max(range[1], end)]
          grown = true
        }
      }
    }
  }

  return range
}
