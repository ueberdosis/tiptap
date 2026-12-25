import type * as Y from 'yjs'

import type { ProsemirrorMapping } from '../../../types/ProsemirrorMapping.js'
import { getFirstTextOffset } from './getFirstTextOffset.js'
import { getYContentOffset } from './getYContentOffset.js'
import { isFillerCaret } from './isFillerCaret.js'

/** A caret in filled content stays on that line, also after someone wrote it to Yjs. */
export const getCaretContentOffset = (
  relPos: Y.RelativePosition,
  decodedPos: Y.AbsolutePosition,
  mapping: ProsemirrorMapping,
) => {
  const { type, index } = decodedPos
  const filled = isFillerCaret(relPos, type) ? mapping.get(type as Y.XmlElement) : undefined
  const offset = filled && !Array.isArray(filled) ? getFirstTextOffset(filled) : null
  return offset ?? getYContentOffset(type, index, mapping)
}
