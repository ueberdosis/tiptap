import type { ContentMatch, Node as PMNode, NodeType } from '@tiptap/pm/model'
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
 * the new type with `setNodeMarkup()`. A row whose schema rejects a state between these steps,
 * such as one that needs a header cell first, gets its new cells in one replacement.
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
    const plan = planMove(lines, isMoved, start, newIndex)

    if (plan) {
      moveChildren(tr, steps, table.start, table.node, plan)
    }

    const movedRows = tr.doc.nodeAt(table.pos) as PMNode

    // A row keeps its size when its cells change type, so the offsets stay valid.
    movedRows.forEach((row, offset, rowIndex) => {
      const target = moved.child(rowIndex)

      if (!movesStepByStep(row, target, null)) {
        const contentStart = table.start + offset + 1

        tr.replaceWith(contentStart, contentStart + row.content.size, target.content)
      }
    })
  } else {
    const map = TableMap.get(table.node)

    table.node.forEach((row, offset, rowIndex) => {
      const contentStart = table.start + offset + 1
      const plan = planMove(columnsOfCells(map, rowIndex), isMoved, start, newIndex)
      const target = moved.child(rowIndex)

      if (!movesStepByStep(row, target, plan)) {
        const mapping = tr.mapping.slice(steps)

        tr.replaceWith(
          mapping.map(contentStart),
          mapping.map(contentStart + row.content.size),
          target.content,
        )
      } else if (plan) {
        moveChildren(tr, steps, contentStart, row, plan)
      }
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

// The children that move and the ones that stay, by index. The first `before` staying children
// end up before the moved ones.
type MovePlan = { moved: number[]; staying: number[]; before: number }

// How the children of a parent move, or `null` when nothing passes the moved ones.
function planMove(
  lines: number[],
  isMoved: (line: number) => boolean,
  start: number,
  newIndex: (index: number) => number,
): MovePlan | null {
  const children = lines.map((_line, child) => child)
  const moved = children.filter(child => isMoved(lines[child]))
  const staying = children.filter(child => !isMoved(lines[child]))
  const before = staying.filter(child => newIndex(lines[child]) < start).length

  // Nothing passes in a row whose cells next to the moved columns are covered from above.
  if (!moved.length || before === staying.filter(child => child < moved[0]).length) {
    return null
  }

  return { moved, staying, before }
}

// Whether the row schema accepts the row after the delete, the insert and each cell type change.
function movesStepByStep(row: PMNode, target: PMNode, plan: MovePlan | null): boolean {
  const typeOf = (child: number) => row.child(child).type
  let children = Array.from({ length: row.childCount }, (_, index) => index)

  if (plan) {
    const { moved, staying, before } = plan

    if (!fitsRow(row, staying.map(typeOf))) {
      return false
    }

    children = [...staying.slice(0, before), ...moved, ...staying.slice(before)]
  }

  const types = children.map(typeOf)

  if (!fitsRow(row, types)) {
    return false
  }

  for (let index = 0; index < types.length; index += 1) {
    types[index] = target.child(index).type

    if (!fitsRow(row, types)) {
      return false
    }
  }

  return true
}

function fitsRow(row: PMNode, types: NodeType[]): boolean {
  let match: ContentMatch | null = row.type.contentMatch

  for (const type of types) {
    match = match.matchType(type)

    if (!match) {
      return false
    }
  }

  return match.validEnd
}

/**
 * Moves the children in `plan.moved`, which follow each other, behind the first `plan.before`
 * staying children. `contentStart` and the positions it leads to are in the document before the
 * steps from `steps` on, and are mapped through them.
 */
function moveChildren(
  tr: Transaction,
  steps: number,
  contentStart: number,
  parent: PMNode,
  { moved, staying, before }: MovePlan,
) {
  const offsets: number[] = []

  parent.forEach((_child, offset) => offsets.push(contentStart + offset))

  const first = moved[0]
  const count = moved.length
  const children = moved.map(child => parent.child(child))
  const from = offsets[first]
  const to = offsets[first + count - 1] + children[count - 1].nodeSize
  const previous = staying[before - 1]
  const at = before === 0 ? contentStart : offsets[previous] + parent.child(previous).nodeSize
  const mapping = () => tr.mapping.slice(steps)

  tr.delete(mapping().map(from), mapping().map(to))
  tr.insert(mapping().map(at), children)
}
