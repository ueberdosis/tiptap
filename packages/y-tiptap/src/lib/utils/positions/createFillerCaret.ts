import * as Y from 'yjs'

/** The caret for a position inside filled content: "start of the element, assoc -1". */
export const createFillerCaret = (
  element: Y.XmlElement,
  filler: number,
  pos: number,
  pNodeSize: number,
) => {
  const inFiller = pos > 0 && (pos <= filler || (element._length === 0 && pos < pNodeSize))
  if (filler === 0 || !inFiller || element._item === null) return null
  return new Y.RelativePosition(element._item.id, null, null, -1)
}
