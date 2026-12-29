import type { Doc, RelativePosition } from 'yjs'
import { getLiveItem } from './getLiveItem.js'

/** Checks if the content a relative position points to was deleted and not brought back by undo. */
export const isRelativePositionDeleted = (doc: Doc, position: RelativePosition): boolean => {
  const id = position.item ?? position.type

  // The root fragment cannot be deleted
  return id !== null && getLiveItem(doc, id) === null
}
