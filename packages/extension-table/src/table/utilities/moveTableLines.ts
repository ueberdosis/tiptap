import type { Node as PMNode } from '@tiptap/core/pm/model'
import { Fragment } from '@tiptap/core/pm/model'
import { TableMap } from '@tiptap/core/pm/tables'

type Grid = (PMNode | null)[][]

/**
 * Returns a copy of `table` with the rows or columns `origin` moved so that the first of them
 * lands at index `start`, or `null` when a cell's content is not allowed in the cell type of
 * the slot it lands in, or when a row's cells or the rows do not fit their schema. `origin` has to hold every row or column its merged cells span.
 *
 * It follows prosemirror-tables' own move: cells take their attributes and content along,
 * while each slot keeps the cell type it had, so header cells stay in place. A moved row keeps
 * its own attributes. Unlike prosemirror-tables, it counts a row or column that no cell starts
 * in, such as a row that merged cells cover completely, so the whole span moves.
 */
export function moveTableLines(
  table: PMNode,
  isRow: boolean,
  origin: [number, number],
  start: number,
): PMNode | null {
  const grid = isRow ? toGrid(table) : transpose(toGrid(table))
  const rows = Array.from({ length: table.childCount }, (_, index) => table.child(index))
  const size = origin[1] - origin[0] + 1

  grid.splice(start, 0, ...grid.splice(origin[0], size))

  if (isRow) {
    rows.splice(start, 0, ...rows.splice(origin[0], size))
  }

  return fromGrid(table, isRow ? grid : transpose(grid), rows)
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

// `rows` are the rows whose attributes each row of the result takes.
function fromGrid(table: PMNode, grid: Grid, rows: PMNode[]): PMNode | null {
  const map = TableMap.get(table)
  const cells = grid.map((slots, row) =>
    slots.flatMap((cell, col) => {
      const type = table.nodeAt(map.map[row * map.width + col])?.type

      return cell && type ? [{ cell, type }] : []
    }),
  )

  // A schema can allow less in a header cell than in a body cell, or the other way round.
  // Checked before any node is built, since building a row can throw for a row that does not fit.
  const fits = cells.every(row => row.every(({ cell, type }) => type.validContent(cell.content)))

  if (!fits) {
    return null
  }

  const rowContents = cells.map(rowCells =>
    Fragment.fromArray(
      rowCells.map(({ cell, type }) => type.createChecked(cell.attrs, cell.content, cell.marks)),
    ),
  )

  // A row schema can also fix the order of cell types, such as a header cell first.
  if (!rowContents.every((content, row) => rows[row].type.validContent(content))) {
    return null
  }

  const newRows = rowContents.map((content, row) =>
    rows[row].type.createChecked(rows[row].attrs, content, rows[row].marks),
  )

  // A table schema can also fix the order of row types, such as a summary row first.
  if (!table.type.validContent(Fragment.fromArray(newRows))) {
    return null
  }

  return table.type.create(table.attrs, newRows, table.marks)
}

function transpose(grid: Grid): Grid {
  return (grid[0] ?? []).map((_, col) => grid.map(row => row[col]))
}
