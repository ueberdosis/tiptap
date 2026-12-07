import type { Node as PMNode } from '@tiptap/pm/model'
import type { Selection } from '@tiptap/pm/state'
import { NodeSelection } from '@tiptap/pm/state'
import { cellAround } from '@tiptap/pm/tables'

import { isCellSelection } from './isCellSelection.js'

/**
 * The cells a command on "the selected cells" acts on: every cell of a cell selection, the
 * cell of a node selection of a cell, or the cell around the head of any other selection. A text selection across several cells
 * counts only the cell its head is in.
 *
 * @returns Each cell with its position, empty outside a table.
 */
export function getSelectedCells(selection: Selection): Array<{ node: PMNode; pos: number }> {
  const cells: Array<{ node: PMNode; pos: number }> = []

  if (isCellSelection(selection)) {
    selection.forEachCell((node, pos) => cells.push({ node, pos }))

    return cells
  }

  // The head of a node selection is after the cell, so it would find no cell or the next one.
  if (selection instanceof NodeSelection && isCell(selection.node)) {
    return [{ node: selection.node, pos: selection.from }]
  }

  const $cell = cellAround(selection.$head)

  if ($cell?.nodeAfter) {
    cells.push({ node: $cell.nodeAfter, pos: $cell.pos })
  }

  return cells
}

function isCell(node: PMNode): boolean {
  const role = node.type.spec.tableRole

  return role === 'cell' || role === 'header_cell'
}
