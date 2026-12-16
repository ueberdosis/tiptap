import * as Y from 'yjs'

/** Checks if the content a relative position points to was deleted and not brought back by undo. */
export const isRelativePositionDeleted = (doc: Y.Doc, position: Y.RelativePosition): boolean => {
  const id = position.item ?? position.type

  // The root fragment cannot be deleted
  if (id === null) return false

  let item: Y.Item | Y.GC = Y.getItem(doc.store, id)

  while (item instanceof Y.Item && item.redone !== null) {
    item = Y.getItem(doc.store, item.redone)
  }

  return item.deleted
}
