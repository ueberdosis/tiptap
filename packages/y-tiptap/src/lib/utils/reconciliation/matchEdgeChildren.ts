import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type * as Y from 'yjs'
import { countMappedEdges } from './countMappedEdges.js'
import { equalYTypePNode } from './equalYTypePNode.js'
import { mappedIdentity } from './mappedIdentity.js'

/** Maps equal children at the start and end, and returns how many match on each side. */
export const matchEdgeChildren = (
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  meta: BindingMetadata,
) => {
  const count = Math.min(yChildren.length, pChildren.length)
  let { left, right } = countMappedEdges(yChildren, pChildren, meta)
  let mappedNodes: Set<unknown> | undefined

  const matchChild = (yIndex: number, pIndex: number) => {
    const yChild = yChildren[yIndex]
    const pChild = pChildren[pIndex]

    if (mappedIdentity(meta.mapping.get(yChild), pChild)) {
      return true
    }

    if (!equalYTypePNode(yChild, pChild, meta.mapping)) {
      return false
    }

    // Equal content must not take a node that belongs to another child
    mappedNodes ??= new Set(yChildren.map(child => meta.mapping.get(child)))

    if (mappedNodes.has(pChild)) {
      return false
    }

    meta.mapping.set(yChild, pChild)
    return true
  }

  while (left + right < count && matchChild(left, left)) {
    left += 1
  }

  while (
    left + right + 1 < count &&
    matchChild(yChildren.length - right - 1, pChildren.length - right - 1)
  ) {
    right += 1
  }

  return { left, right }
}
