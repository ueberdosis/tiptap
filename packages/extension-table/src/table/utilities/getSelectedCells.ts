import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Selection } from '@tiptap/core/pm/state'
import { NodeSelection } from '@tiptap/core/pm/state'
import { cellAround, cellNear } from '@tiptap/core/pm/tables'

import { isCellSelection } from './isCellSelection.js'

/**
 * The cells a command on "the selected cells" acts on: every cell of a cell selection, the
 * cell of a node selection of a cell, or the cell around the head of any other selection. A text
 * selection across several cells counts only the cell its head is in. A gap cursor between cells
 * counts the cell after it, or the one before it at the end of a row.
 *
 * @returns Each cell with its position, empty outside a table.
 */
export function getSelectedCells(selection: Selection): Array<{ node: PMNode; pos: number }> {
  const cells: Array<{ node: PMNode; pos: number }> = []

  if (isCellSelection(selection)) {
    // A missing cell in a table that is not repaired yet comes back as the first row.
    selection.forEachCell((node, pos) => {
      if (isCell(node)) {
        cells.push({ node, pos })
      }
    })

    return cells
  }

  // The head of a node selection is after the cell, so it would find no cell or the next one.
  if (selection instanceof NodeSelection && isCell(selection.node)) {
    return [{ node: selection.node, pos: selection.from }]
  }

  const { $head } = selection
  // A gap cursor between the cells of a row acts on the cell next to it.
  const $cell = $head.parent.type.spec.tableRole === 'row' ? cellNear($head) : cellAround($head)

  if ($cell?.nodeAfter) {
    cells.push({ node: $cell.nodeAfter, pos: $cell.pos })
  }

  return cells
}

function isCell(node: PMNode): boolean {
  const role = node.type.spec.tableRole

  return role === 'cell' || role === 'header_cell'
}
