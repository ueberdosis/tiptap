import type { Transaction } from 'prosemirror-state'
import type { RelativeBookmark } from '../../../types/RelativeBookmark.js'
import type { ProsemirrorBinding } from '../binding/ProsemirrorBinding.js'
import { createMappable } from './createMappable.js'
import { getSelectionType } from './getSelectionType.js'
import { isRelativePositionDeleted } from './isRelativePositionDeleted.js'
import { relativePositionToAbsolutePosition } from './relativePositionToAbsolutePosition.js'

/** Restores a captured bookmark. Returns false when the original selection no longer fits. */
export const restoreRelativeBookmark = (
  tr: Transaction,
  { bookmark, positions }: RelativeBookmark,
  binding: ProsemirrorBinding,
): boolean => {
  const toAbsolutePosition = (pos: number) => {
    const relative = positions.get(pos)

    // Yjs resolves deleted content to its neighbor, which the user never selected
    if (!relative || isRelativePositionDeleted(binding.doc, relative)) {
      throw new RangeError('The bookmark position no longer exists')
    }

    const absolute = relativePositionToAbsolutePosition(
      binding.doc,
      binding.type,
      relative,
      binding.mapping,
    )

    if (absolute === null) throw new RangeError('The bookmark position cannot be resolved')

    return absolute
  }

  try {
    const selection = bookmark.map(createMappable(toAbsolutePosition)).resolve(tr.doc)

    // Text selections have their own recovery for moved blocks
    if (getSelectionType(selection) === 'text') return false

    tr.setSelection(selection)

    return true
  } catch {
    return false
  }
}
