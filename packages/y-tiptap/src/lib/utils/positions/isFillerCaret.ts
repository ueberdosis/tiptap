import * as Y from 'yjs'

/** Elements this client drew with filled content. */
export const filledElements = new WeakSet<Y.XmlElement>()

// A caret in filled content is stored as "start of the element, assoc -1"
export const isFillerCaret = (relPos: Y.RelativePosition, type: unknown) =>
  type instanceof Y.XmlElement &&
  filledElements.has(type) &&
  relPos.item === null &&
  relPos.assoc < 0
