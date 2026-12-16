import * as Y from 'yjs'

/** Finds the Yjs item with this ID, also after undo brought it back. Returns null when it is deleted. */
export const getLiveItem = (doc: Y.Doc, id: Y.ID): Y.Item | null => {
  let item: Y.Item | Y.GC = Y.getItem(doc.store, id)

  while (item instanceof Y.Item && item.redone !== null) {
    item = Y.getItem(doc.store, item.redone)
  }

  return item instanceof Y.Item && !item.deleted ? item : null
}
