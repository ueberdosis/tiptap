import type { Node } from 'prosemirror-model'
import type { Doc, RelativePosition } from 'yjs'
import { isRelativePositionDeleted } from './isRelativePositionDeleted.js'

const countEqualNodes = (doc: Node, target: Node) => {
  let count = 0
  doc.descendants(node => {
    if (node.eq(target)) {
      count += 1
    }
    return true
  })
  return count
}

/** Checks if a caret from an empty block still resolves into that same block. */
export const isInOwnEmptyBlock = (
  oldDoc: Node,
  newDoc: Node,
  oldAbs: number,
  resolvedAbs: number | null,
  relativePosition: RelativePosition,
  yDoc: Doc,
) => {
  if (resolvedAbs === null) {
    return false
  }
  const $old = oldDoc.resolve(oldAbs)
  const $new = newDoc.resolve(resolvedAbs)
  if (
    !$old.parent.isTextblock ||
    $old.parent.content.size > 0 ||
    $old.depth !== $new.depth ||
    isRelativePositionDeleted(yDoc, relativePosition)
  ) {
    return false
  }

  for (let depth = $old.depth; depth > 0; depth--) {
    const oldNode = $old.node(depth)
    const newNode = $new.node(depth)
    if (!oldNode.sameMarkup(newNode)) {
      return false
    }
    // A move can reuse this block for content that was elsewhere
    if (
      !oldNode.eq(newNode) &&
      countEqualNodes(newDoc, newNode) <= countEqualNodes(oldDoc, newNode)
    ) {
      return false
    }
  }
  return true
}
