import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { TableMap } from '@tiptap/pm/tables'

/**
 * Turns the table at `table.pos` into `moved`, the result of `moveTableLines()`, with steps that
 * touch only what moves. Moved rows, or in each row the cells of moved columns, are deleted and
 * inserted at their new place, and every other row and cell keeps its node. In a
 * collaborative editor, y-tiptap matches the moved table by node and keeps only the longest
 * run of rows, or of cells in a row, that stays in order. So an edit made at the same time in
 * a row or column outside the range between the old and the new index is kept. In that range,
 * an edit in a moved row or column, or in one it passes, can be lost.
 *
 * A cell that lands in a slot of the other cell type, because header cells stay in place, gets
 * the new type with `setNodeMarkup()`.
 *
 * @param newIndex - The index a row or column has after the move, by its index before.
 */
export function replaceMovedLines(
  tr: Transaction,
  table: { node: PMNode; pos: number; start: number },
  moved: PMNode,
  isRow: boolean,
  origin: [number, number],
  start: number,
  newIndex: (index: number) => number,
) {
  const steps = tr.steps.length
  const isMoved = (line: number) => line >= origin[0] && line <= origin[1]

  if (isRow) {
    const lines = Array.from({ length: table.node.childCount }, (_, row) => row)

    moveChildren(tr, steps, table.start, table.node, lines, isMoved, start, newIndex)
  } else {
    const map = TableMap.get(table.node)

    table.node.forEach((row, offset, rowIndex) => {
      moveChildren(
        tr,
        steps,
        table.start + offset + 1,
        row,
        columnsOfCells(map, rowIndex),
        isMoved,
        start,
        newIndex,
      )
    })
  }

  const current = tr.doc.nodeAt(table.pos) as PMNode

  // Changing the markup keeps the size of a cell, so the positions stay valid.
  current.forEach((row, rowOffset, rowIndex) => {
    row.forEach((cell, cellOffset, cellIndex) => {
      const target = moved.child(rowIndex).child(cellIndex)

      if (!cell.hasMarkup(target.type, target.attrs, target.marks)) {
        tr.setNodeMarkup(
          table.start + rowOffset + 1 + cellOffset,
          target.type,
          target.attrs,
          target.marks,
        )
      }
    })
  })
}

// The column each cell of the row starts in, in the order of the cells.
function columnsOfCells(map: TableMap, row: number): number[] {
  const columns: number[] = []

  for (let col = 0; col < map.width; col += 1) {
    const index = row * map.width + col
    const pos = map.map[index]
    const startsHere =
      (row === 0 || map.map[index - map.width] !== pos) && (col === 0 || map.map[index - 1] !== pos)

    if (startsHere) {
      columns.push(col)
    }
  }

  return columns
}

/**
 * Moves the children of `parent` whose line is moved, which follow each other, behind the
 * children that end up before them. `contentStart` and the positions it leads to are in the
 * document before the steps from `steps` on, and are mapped through them.
 */
function moveChildren(
  tr: Transaction,
  steps: number,
  contentStart: number,
  parent: PMNode,
  lines: number[],
  isMoved: (line: number) => boolean,
  start: number,
  newIndex: (index: number) => number,
) {
  const first = lines.findIndex(isMoved)

  if (first < 0) {
    return
  }

  const count = lines.filter(isMoved).length
  const staying = lines.map((_line, child) => child).filter(child => !isMoved(lines[child]))
  const before = staying.filter(child => newIndex(lines[child]) < start).length

  // Nothing passes the moved children in this parent, such as a row whose cells next to the
  // moved columns are all covered by merged cells from above.
  if (before === staying.filter(child => child < first).length) {
    return
  }

  const offsets: number[] = []

  parent.forEach((_child, offset) => offsets.push(contentStart + offset))

  const children = Array.from({ length: count }, (_, index) => parent.child(first + index))
  const from = offsets[first]
  const to = offsets[first + count - 1] + children[count - 1].nodeSize
  const previous = staying[before - 1]
  const at = before === 0 ? contentStart : offsets[previous] + parent.child(previous).nodeSize
  const mapping = () => tr.mapping.slice(steps)

  tr.delete(mapping().map(from), mapping().map(to))
  tr.insert(mapping().map(at), children)
}
