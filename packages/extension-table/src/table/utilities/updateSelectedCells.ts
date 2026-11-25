import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { cellAround, CellSelection } from '@tiptap/pm/tables'

/**
 * Sets an attribute of each selected cell, or of the cell with the cursor, to a value
 * computed from the cell.
 *
 * @param next - The new value for a cell.
 * @returns True if a cell's attribute changed, otherwise false.
 */
export function updateSelectedCells(
  tr: Transaction,
  dispatch: unknown,
  name: string,
  next: (cell: PMNode) => unknown,
): boolean {
  const changes: Array<{ pos: number; value: unknown }> = []
  const change = (cell: PMNode, pos: number) => {
    const value = next(cell)

    if (JSON.stringify(value) !== JSON.stringify(cell.attrs[name])) {
      changes.push({ pos, value })
    }
  }

  if (tr.selection instanceof CellSelection) {
    tr.selection.forEachCell(change)
  } else {
    const $cell = cellAround(tr.selection.$head)

    if ($cell?.nodeAfter) {
      change($cell.nodeAfter, $cell.pos)
    }
  }

  if (dispatch) {
    // Attributes do not change the size of a node, so the positions stay valid.
    changes.forEach(({ pos, value }) => {
      tr.setNodeAttribute(pos, name, value)
    })
  }

  return changes.length > 0
}
