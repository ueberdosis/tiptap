import type * as Y from 'yjs'

/** Whether a delete took a child from `element`. A merge or undo leaves such items. */
export const hasDeletedChild = (element: Y.XmlElement) => {
  for (let item = element._start; item !== null; item = item.right) {
    if (item.deleted) return true
  }
  return false
}
