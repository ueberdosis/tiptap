import type { Selection } from 'prosemirror-state'
import type { RelativePosition } from 'yjs'
import type { RelativeBookmark } from '../../../types/RelativeBookmark.js'
import type { ProsemirrorBinding } from '../binding/ProsemirrorBinding.js'
import { absolutePositionToRelativePosition } from './absolutePositionToRelativePosition.js'
import { createMappable } from './createMappable.js'
import { getRangeItems } from './getRangeItems.js'

/** Captures a selection's own bookmark. Returns undefined when the selection has no usable one. */
export const getRelativeBookmark = (
  selection: Selection,
  binding: ProsemirrorBinding,
): RelativeBookmark | undefined => {
  const positions = new Map<number, RelativePosition>()

  try {
    const bookmark = selection.getBookmark()

    bookmark.map(
      createMappable(pos => {
        positions.set(pos, absolutePositionToRelativePosition(pos, binding.type, binding.mapping))
        return pos
      }),
    )

    return {
      bookmark,
      positions,
      blocks: Array.from(getRangeItems(selection, binding), item => item.id),
    }
  } catch {
    return undefined
  }
}
