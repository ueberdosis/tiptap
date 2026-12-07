import type { ResolvedPos } from '@tiptap/pm/model'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import { TextSelection } from '@tiptap/pm/state'
import { CellSelection, cellAround, TableMap } from '@tiptap/pm/tables'

import { isCellSelection } from './isCellSelection.js'

/**
 * Widens the selection one step inside a table: from the cursor to the cell's content, from
 * the cell's content to the whole table. From a whole table nested in a cell, it goes on to
 * the whole table around it, one table per step. A selection of a whole table that is not
 * nested, or one outside a table, is left alone, so select all goes on to the whole document.
 *
 * @returns The transaction with the wider selection, or `null` to let select all run.
 */
export function selectAllInCell(state: EditorState): Transaction | null {
  const { selection, doc } = state

  if (isCellSelection(selection)) {
    if (!selection.isRowSelection() || !selection.isColSelection()) {
      return selectTable(state, selection.$anchorCell)
    }

    // The table's own position lies in the cell around it, if there is one.
    const $outerCell = cellAround(doc.resolve(selection.$anchorCell.before(-1)))

    return $outerCell ? selectTable(state, $outerCell) : null
  }

  const $cell = sharedCell(selection.$from, selection.to)
  const cell = $cell?.nodeAfter

  if (!$cell || !cell) {
    return null
  }

  const content = TextSelection.between(
    doc.resolve($cell.pos + 1),
    doc.resolve($cell.pos + cell.nodeSize - 1),
  )

  if (selection.from === content.from && selection.to === content.to) {
    return selectTable(state, $cell)
  }

  return state.tr.setSelection(content)
}

function selectTable(state: EditorState, $cell: ResolvedPos): Transaction {
  const table = $cell.node(-1)
  const tableStart = $cell.start(-1)
  const map = TableMap.get(table)

  return state.tr.setSelection(
    CellSelection.create(
      state.doc,
      tableStart + map.map[0],
      tableStart + map.map[map.map.length - 1],
    ),
  )
}

/**
 * The innermost cell that holds both ends of a selection, as a position right before it.
 * The content of a cell that starts with a nested table starts inside that table, so the
 * cell around one end alone would be the nested one.
 */
function sharedCell($from: ResolvedPos, to: number): ResolvedPos | null {
  for (let depth = $from.sharedDepth(to); depth > 0; depth -= 1) {
    const role = $from.node(depth).type.spec.tableRole

    if (role === 'cell' || role === 'header_cell') {
      return $from.doc.resolve($from.before(depth))
    }
  }

  return null
}
