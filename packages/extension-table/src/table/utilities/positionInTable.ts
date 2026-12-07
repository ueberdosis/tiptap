import type { Node as PMNode } from '@tiptap/pm/model'
import type { Selection } from '@tiptap/pm/state'

import { isCellSelection } from './isCellSelection.js'

/**
 * A position inside the table a command acts on: the table at `pos`, or, without `pos`, the
 * table of the selection. `null` when `pos` is not in the document.
 *
 * A node view's `getPos()` gives the position of the table itself, which is just before it, so
 * that one moves one step inside.
 */
export function positionInTable(
  { doc, selection }: { doc: PMNode; selection: Selection },
  pos?: number,
): number | null {
  // A cell selection starts inside its first cell, and that cell can start with a nested
  // table. The anchor cell always belongs to the table the cells are selected in.
  const at = pos ?? (isCellSelection(selection) ? selection.$anchorCell.pos : selection.from)

  if (!Number.isInteger(at) || at < 0 || at > doc.content.size) {
    return null
  }

  return doc.nodeAt(at)?.type.spec.tableRole === 'table' ? at + 1 : at
}
