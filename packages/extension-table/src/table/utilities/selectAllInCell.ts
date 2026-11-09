import type { EditorState, Transaction } from '@tiptap/pm/state'
import { TextSelection } from '@tiptap/pm/state'
import { CellSelection, cellAround, TableMap } from '@tiptap/pm/tables'

import { isCellSelection } from './isCellSelection.js'

/**
 * Widens the selection one step inside a table: from the cursor to the cell's content, from
 * the cell's content to the whole table. A selection of the whole table, or one outside a
 * table, is left alone, so select all goes on to the whole document.
 *
 * @returns The transaction with the wider selection, or `null` to let select all run.
 */
export function selectAllInCell(state: EditorState): Transaction | null {
  const { selection, doc } = state

  if (isCellSelection(selection)) {
    return selection.isRowSelection() && selection.isColSelection() ? null : selectTable(state)
  }

  const $cell = cellAround(selection.$head)
  const cell = $cell?.nodeAfter

  if (!$cell || !cell || cellAround(selection.$anchor)?.pos !== $cell.pos) {
    return null
  }

  const content = TextSelection.between(
    doc.resolve($cell.pos + 1),
    doc.resolve($cell.pos + cell.nodeSize - 1),
  )

  if (selection.from === content.from && selection.to === content.to) {
    return selectTable(state)
  }

  return state.tr.setSelection(content)
}

function selectTable(state: EditorState): Transaction | null {
  const $cell = isCellSelection(state.selection)
    ? state.selection.$anchorCell
    : cellAround(state.selection.$head)

  if (!$cell) {
    return null
  }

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
