import * as Y from 'yjs'

// A caret in filled content is stored as "start of the element, assoc -1"
export const isFillerCaret = (relPos: Y.RelativePosition, type: unknown) =>
  type instanceof Y.XmlElement && relPos.item === null && relPos.assoc < 0
