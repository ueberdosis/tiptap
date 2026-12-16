import type { Node as ProseMirrorNode, ResolvedPos } from '@tiptap/core/pm/model'
import type { Selection } from '@tiptap/core/pm/state'

export interface ProseMirrorCellSelection extends Selection {
  $anchorCell: ResolvedPos
  $headCell: ResolvedPos
  forEachCell(f: (node: ProseMirrorNode, pos: number) => void): void
}

/**
 * Check whether a selection provides the cell-iteration API.
 *
 * @param selection - Selection to inspect.
 * @returns Whether the selection is a table cell selection.
 * @example ```js
 * isProseMirrorCellSelection(editor.state.selection)
 * ```
 */
export function isProseMirrorCellSelection(
  selection: unknown,
): selection is ProseMirrorCellSelection {
  if (selection === null || typeof selection !== 'object') {
    return false
  }

  return 'forEachCell' in selection && typeof selection.forEachCell === 'function'
}
