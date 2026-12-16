import { Plugin, PluginKey } from '@tiptap/core/pm/state'
import { cellAround } from '@tiptap/core/pm/tables'
import { Decoration, DecorationSet } from '@tiptap/core/pm/view'

import { isCellSelection } from './isCellSelection.js'

const markCursorCellPluginKey = new PluginKey('markCursorCell')

/**
 * Marks the cell that holds the cursor with `data-tt-cursor-cell`. CSS cannot see where the
 * cursor is, and `.selectedCell` only exists for a cell selection.
 *
 * The mark follows the selection, also while the editor is not focused, so a toolbar can show
 * which cell it acts on. A stylesheet that wants it only with focus uses `.tiptap:focus-within`.
 *
 * Only the innermost cell is marked. A cell around a nested table can be matched with
 * `:has([data-tt-cursor-cell])`. A cell selection marks no cell, since it has `.selectedCell`.
 */
export function markCursorCell(): Plugin {
  return new Plugin({
    key: markCursorCellPluginKey,
    props: {
      decorations(state) {
        const { selection } = state

        if (isCellSelection(selection)) {
          return null
        }

        const $cell = cellAround(selection.$head)
        const cell = $cell?.nodeAfter

        if (!$cell || !cell) {
          return null
        }

        return DecorationSet.create(state.doc, [
          Decoration.node($cell.pos, $cell.pos + cell.nodeSize, { 'data-tt-cursor-cell': '' }),
        ])
      },
    },
  })
}
