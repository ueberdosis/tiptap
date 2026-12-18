import type { RelativeSelection } from '../../../types/RelativeSelection.js'
import type { EditorState } from 'prosemirror-state'
import { absolutePositionToRelativePosition } from './absolutePositionToRelativePosition.js'
import { getRelativeBookmark } from './getRelativeBookmark.js'
import { getSelectionType } from './getSelectionType.js'
import type { ProsemirrorBinding } from '../binding/ProsemirrorBinding.js'

const typesWithOwnRestore = new Set(['text', 'node', 'nodeRange', 'all'])

/** Captures the current selection as Yjs relative positions and absolute fallback positions. */
export const getRelativeSelection = (
  pmbinding: ProsemirrorBinding,
  state: Pick<EditorState, 'selection'>,
): RelativeSelection => {
  const selection = state.selection
  const selectionType = getSelectionType(selection)
  const type = selectionType ?? 'text'
  const hasOwnRestore = selectionType !== undefined && typesWithOwnRestore.has(selectionType)
  return {
    type,
    depth:
      type === 'nodeRange' && 'depth' in selection && typeof selection.depth === 'number'
        ? selection.depth
        : undefined,
    anchor: absolutePositionToRelativePosition(
      state.selection.anchor,
      pmbinding.type,
      pmbinding.mapping,
    ),
    head: absolutePositionToRelativePosition(
      state.selection.head,
      pmbinding.type,
      pmbinding.mapping,
    ),
    absAnchor: state.selection.anchor,
    absHead: state.selection.head,
    bookmark: hasOwnRestore ? undefined : getRelativeBookmark(selection, pmbinding),
  }
}
