import type * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { fillRequiredContent } from '../conversion/fillRequiredContent.js'
import { filledElements } from '../positions/isFillerCaret.js'

/** Leading children the view would fill in again by itself. They are not an edit. */
export const countUntouchedFiller = (yType: unknown, node: PModel.Node) => {
  if (!(yType instanceof Y.XmlElement) || yType._length > 0 || node.inlineContent) return 0
  if (!filledElements.has(yType)) return 0
  const drawn = fillRequiredContent(node.type)
  const untouched =
    drawn.length === node.childCount && drawn.every((child, index) => child.eq(node.child(index)))
  return untouched ? drawn.length : 0
}
