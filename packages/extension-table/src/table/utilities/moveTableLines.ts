import type { Node as PMNode } from '@tiptap/pm/model'
import { TableMap } from '@tiptap/pm/tables'

type Grid = (PMNode | null)[][]

/**
 * Returns a copy of `table` with the rows or columns `origin` moved so that the first of them
 * lands at index `start`, or `null` when a cell's content is not allowed in the cell type of
 * the slot it lands in. `origin` has to hold every row or column its merged cells span.
 *
 * It follows prosemirror-tables' own move: cells take their attributes and content along,
 * while each slot keeps the cell type it had, so header cells stay in place. Unlike
 * prosemirror-tables, it counts a row or column that no cell starts in, such as a row that
 * merged cells cover completely, so the whole span moves.
 */
export function moveTableLines(
  table: PMNode,
  isRow: boolean,
  origin: [number, number],
  start: number,
): PMNode | null {
  const grid = isRow ? toGrid(table) : transpose(toGrid(table))
  const moved = grid.splice(origin[0], origin[1] - origin[0] + 1)

  grid.splice(start, 0, ...moved)

  return fromGrid(table, isRow ? grid : transpose(grid))
}

// toGrid, fromGrid and transpose share the grid shape: one entry per slot, the cell in the
// slot where it starts and `null` in the slots it covers.
function toGrid(table: PMNode): Grid {
  const map = TableMap.get(table)

  return Array.from({ length: map.height }, (_, row) =>
    Array.from({ length: map.width }, (_, col) => {
      const index = row * map.width + col
      const pos = map.map[index]
      const covered =
        (row > 0 && map.map[index - map.width] === pos) || (col > 0 && map.map[index - 1] === pos)

      return covered ? null : table.nodeAt(pos)
    }),
  )
}

function fromGrid(table: PMNode, grid: Grid): PMNode | null {
  const map = TableMap.get(table)
  const rows: PMNode[] = []
  let fits = true

  grid.forEach((slots, row) => {
    const cells: PMNode[] = []

    slots.forEach((cell, col) => {
      const typeOfSlot = table.nodeAt(map.map[row * map.width + col])?.type

      if (!cell || !typeOfSlot) {
        return
      }

      // A schema can allow less in a header cell than in a body cell, or the other way round.
      if (!typeOfSlot.validContent(cell.content)) {
        fits = false

        return
      }

      cells.push(typeOfSlot.createChecked(cell.attrs, cell.content, cell.marks))
    })

    const oldRow = table.child(row)

    rows.push(oldRow.type.createChecked(oldRow.attrs, cells, oldRow.marks))
  })

  return fits ? table.type.createChecked(table.attrs, rows, table.marks) : null
}

function transpose(grid: Grid): Grid {
  return (grid[0] ?? []).map((_, col) => grid.map(row => row[col]))
}
