import { Node } from 'prosemirror-model'
import { attrsEqual } from './attrsEqual.js'

/** True when `block` is the only node in `doc` with its type and attrs. */
export const isUniqueBlock = (doc: Node, block: Node) => {
  let count = 0
  doc.descendants(node => {
    if (count > 1) {
      return false
    }
    if (node.type === block.type && attrsEqual(node.attrs, block.attrs)) {
      count += 1
    }
    // keep going into textblocks: an inline node with block content (a footnote) can hold a matching block
    return true
  })
  return count === 1
}
