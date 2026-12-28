import * as Y from 'yjs'

/** Finds the Yjs item with this ID, also after undo brought it back. Returns null when it is deleted. */
export const getLiveItem = (doc: Y.Doc, id: Y.ID): Y.Item | null => {
  let item: Y.Item | Y.GC = Y.getItem(doc.store, id)

  let offset = id.clock - item.id.clock

  while (item instanceof Y.Item && item.redone !== null) {
    // Stay on the same character when undo recreated a longer text
    const redone = Y.createID(item.redone.client, item.redone.clock + offset)

    item = Y.getItem(doc.store, redone)
    offset = redone.clock - item.id.clock
  }

  return item instanceof Y.Item && !item.deleted ? item : null
}
