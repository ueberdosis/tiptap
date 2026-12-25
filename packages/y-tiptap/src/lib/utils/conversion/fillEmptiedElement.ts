import type * as PModel from 'prosemirror-model'
import type * as Y from 'yjs'
import { filledElements } from '../positions/isFillerCaret.js'
import { fillRequiredContent } from './fillRequiredContent.js'
import { wasEmptiedByDelete } from './wasEmptiedByDelete.js'

/** A node that a delete emptied is drawn filled. Other invalid content is still reported. */
export const fillEmptiedElement = (
  el: Y.XmlElement,
  children: PModel.Node[],
  schema: PModel.Schema,
  isLive: boolean,
  reportInvalidContent: unknown,
) => {
  if (!isLive || !reportInvalidContent || el.length > 0 || !wasEmptiedByDelete(el)) return children
  const filler = fillRequiredContent(schema.nodes[el.nodeName])
  if (filler.length === 0) return children
  filledElements.add(el)
  return filler
}
