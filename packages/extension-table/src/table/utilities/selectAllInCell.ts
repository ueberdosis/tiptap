import type { Node as PMNode, ResolvedPos } from '@tiptap/core/pm/model'
import type { EditorState, Selection, Transaction } from '@tiptap/core/pm/state'
import { TextSelection } from '@tiptap/core/pm/state'
import { CellSelection, cellAround, TableMap } from '@tiptap/core/pm/tables'

import { isCellSelection } from './isCellSelection.js'

/**
 * Widens the selection one step inside a table: from the cursor to the cell's content, or to
 * the cell itself when a text selection cannot hold its content, and from there to the whole
 * table. From a whole table nested in a cell, it goes on to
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

  const start = $cell.pos + 1
  const end = $cell.pos + cell.nodeSize - 1
  const content = TextSelection.between(doc.resolve(start), doc.resolve(end))

  // A text selection cannot hold a leaf block at an edge of the cell, such as a horizontal
  // rule, and prosemirror-tables shrinks one that ends at the start of another cell. The cell
  // itself is selected then, or select all would stay on the shrunk selection.
  const coversCell =
    content.from === textStart(doc, start) &&
    content.to === textEnd(doc, end) &&
    !endsAtStartOfOtherCell(content)
  const isAtContent = selection.from === content.from && selection.to === content.to

  if (coversCell) {
    return isAtContent ? selectTable(state, $cell) : state.tr.setSelection(content)
  }

  // A cell without text has none, and `TextSelection.between()` finds text outside it.
  const isInCell = content.from >= start && content.to <= end

  // The only cell's selection is the whole table, which Delete removes, so its text comes first.
  if (!isAtContent && isInCell && isOnlyCell($cell)) {
    return state.tr.setSelection(content)
  }

  return state.tr.setSelection(CellSelection.create(doc, $cell.pos))
}

function isOnlyCell($cell: ResolvedPos): boolean {
  const map = TableMap.get($cell.node(-1))

  return map.cellsInRect({ left: 0, top: 0, right: map.width, bottom: map.height }).length === 1
}

// Where the text of the first textblock from `pos` on starts, through the nodes that open
// there, or `null` when a leaf comes first.
function textStart(doc: PMNode, pos: number): number | null {
  let at = pos

  for (let node = doc.nodeAt(at); node && !node.isLeaf; node = doc.nodeAt(at)) {
    if (node.isTextblock) {
      return at + 1
    }

    at += 1
  }

  return null
}

// Where the text of the last textblock before `pos` ends, through the nodes that close there,
// or `null` when a leaf comes last.
function textEnd(doc: PMNode, pos: number): number | null {
  let at = pos

  for (let node = doc.resolve(at).nodeBefore; node && !node.isLeaf;) {
    if (node.isTextblock) {
      return at - 1
    }

    at -= 1
    node = doc.resolve(at).nodeBefore
  }

  return null
}

// The case in which prosemirror-tables shrinks a text selection to its first textblock.
function endsAtStartOfOtherCell({ $from, $to }: Selection): boolean {
  return $to.parentOffset === 0 && cellAround($from)?.pos !== cellAround($to)?.pos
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
