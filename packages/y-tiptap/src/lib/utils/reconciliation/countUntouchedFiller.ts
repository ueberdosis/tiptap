import type * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { fillRequiredContent } from '../conversion/fillRequiredContent.js'

// True when the Yjs children alone break the schema, so the view fills the node
const isHollow = (yType: Y.XmlElement, type: PModel.NodeType) => {
  let match: PModel.ContentMatch | null = type.contentMatch
  for (const child of yType.toArray()) {
    match = match && match.matchType(type.schema.nodes[(child as Y.XmlElement).nodeName])
  }
  return !match?.validEnd
}

/** Leading children the view would fill in again by itself. They are not an edit. */
export const countUntouchedFiller = (yType: unknown, node: PModel.Node) => {
  if (!(yType instanceof Y.XmlElement) || node.inlineContent) return 0
  const extra = node.childCount - yType._length
  if (extra <= 0 || !isHollow(yType, node.type)) return 0
  const drawn = fillRequiredContent(node.type, node.content.content.slice(extra))
  const untouched =
    drawn.length === node.childCount && drawn.every((child, index) => child.eq(node.child(index)))
  return untouched ? extra : 0
}
