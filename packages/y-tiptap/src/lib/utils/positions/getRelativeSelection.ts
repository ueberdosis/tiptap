import type { RelativeSelection } from '../../../types/RelativeSelection.js'
import type { EditorState } from 'prosemirror-state'
import * as Y from 'yjs'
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
  const anchor = absolutePositionToRelativePosition(
    selection.anchor,
    pmbinding.type,
    pmbinding.mapping,
  )
  const head =
    selection.head === selection.anchor
      ? new Y.RelativePosition(anchor.type, anchor.tname, anchor.item, anchor.assoc)
      : absolutePositionToRelativePosition(selection.head, pmbinding.type, pmbinding.mapping)

  return {
    type,
    depth:
      type === 'nodeRange' && 'depth' in selection && typeof selection.depth === 'number'
        ? selection.depth
        : undefined,
    anchor,
    head,
    absAnchor: selection.anchor,
    absHead: selection.head,
    bookmark: hasOwnRestore ? undefined : getRelativeBookmark(selection, pmbinding),
  }
}
