import * as Y from 'yjs'

/** A merge leaves deleted children. Undo restores an element empty, put before its old self. */
export const wasEmptiedByDelete = (element: Y.XmlElement) => {
  for (let item = element._start; item !== null; item = item.right) {
    if (item.deleted) return true
  }
  // A restored element has no history of its own, so look at what it or a parent was put before.
  const { store } = element.doc!
  for (let item = element._item; item !== null; item = (item.parent as Y.XmlElement)._item) {
    if (item.rightOrigin !== null && Y.getItem(store, item.rightOrigin).deleted) return true
  }
  return false
}
