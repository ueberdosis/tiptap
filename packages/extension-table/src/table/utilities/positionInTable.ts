import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Selection } from '@tiptap/core/pm/state'
import { NodeSelection } from '@tiptap/core/pm/state'

import { isCellSelection } from './isCellSelection.js'

function isTable(node: PMNode | null | undefined): boolean {
  return node?.type.spec.tableRole === 'table'
}

/**
 * A position inside the table a command acts on: the table at `pos`, or, without `pos`, the
 * table of the selection. `null` when `pos` is not in the document.
 *
 * A node view's `getPos()` gives the position of the table itself, which is just before it, so
 * that one moves one step inside. Without `pos`, only a node selection of a table means that
 * table. Any other selection means the table around it, so a selection of the whole document
 * or a gap cursor before a table is in no table.
 */
export function positionInTable(
  { doc, selection }: { doc: PMNode; selection: Selection },
  pos?: number,
): number | null {
  if (pos === undefined) {
    // A cell selection starts inside its first cell, and that cell can start with a nested
    // table. The anchor cell always belongs to the table the cells are selected in.
    if (isCellSelection(selection)) {
      return selection.$anchorCell.pos
    }

    return selection instanceof NodeSelection && isTable(selection.node)
      ? selection.from + 1
      : selection.from
  }

  if (!Number.isInteger(pos) || pos < 0 || pos > doc.content.size) {
    return null
  }

  return isTable(doc.nodeAt(pos)) ? pos + 1 : pos
}
