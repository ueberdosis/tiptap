import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type { MappedChildAnchor } from '../../../types/MappedChildAnchor.js'
import type * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { normalizePNodeContent } from '../conversion/normalizePNodeContent.js'
import { countMappedEdges } from './countMappedEdges.js'
import { ytextTrans } from './ytextTrans.js'

// Text received from another user is not mapped, so it is compared by value
const getComparableY = (yNode: Y.XmlElement | Y.XmlHook | Y.XmlText, meta: BindingMetadata) =>
  yNode instanceof Y.XmlText ? ytextTrans(yNode).str : meta.mapping.get(yNode)

const getComparableP = (content: PModel.Node | PModel.Node[]) =>
  Array.isArray(content) ? content.map(node => node.text).join('') : content

const hasOtherKnownContent = (
  anchor: MappedChildAnchor,
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  meta: BindingMetadata,
) => {
  const known = new Set<unknown>()

  pChildren.forEach((pChild, index) => {
    if (index !== anchor.pIndex && !Array.isArray(pChild)) {
      normalizePNodeContent(pChild).forEach(content => known.add(getComparableP(content)))
    }
  })

  return yChildren.some(
    yChild =>
      yChild !== anchor.yChild &&
      yChild instanceof Y.XmlElement &&
      yChild.toArray().some(yNode => known.has(getComparableY(yNode, meta))),
  )
}

/** Checks if the only unchanged child can split its siblings without separating known content. */
export const canKeepSingleAnchor = (
  anchor: MappedChildAnchor,
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  meta: BindingMetadata,
) => {
  const { left, right } = countMappedEdges(yChildren, pChildren, meta)

  // Edge matching already keeps an anchor at the start or end
  return left + right === 0 && !hasOtherKnownContent(anchor, yChildren, pChildren, meta)
}
