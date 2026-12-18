import type { FragmentUpdater } from '../../../types/FragmentUpdater.js'
import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type { TransactionSource } from '../../../types/TransactionSource.js'
import * as Y from 'yjs'
import { findMovedNodes } from './findMovedNodes.js'
import { findMappedChildAnchors } from './findMappedChildAnchors.js'
import { getRangesBetweenAnchors } from './getRangesBetweenAnchors.js'
import { matchEqualEnds } from './matchEqualEnds.js'
import { updateMatchingYChild } from './updateMatchingYChild.js'
import { reconcileUnanchoredChildren } from './reconcileUnanchoredChildren.js'

export const reconcileMappedChildren = (
  y: TransactionSource,
  yDomFragment: Y.XmlFragment,
  pChildren: NormalizedPNodeContent,
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  meta: BindingMetadata,
  updateFragment: FragmentUpdater,
) => {
  const anchors = findMappedChildAnchors(yChildren, pChildren, meta)
  // A node used twice does not show which copy is the original
  if (
    anchors.length === 1 &&
    pChildren.includes(pChildren[anchors[0].pIndex], anchors[0].pIndex + 1)
  ) {
    return false
  }
  if (
    !anchors.some(anchor => anchor.yIndex !== anchor.pIndex) ||
    anchors.some(anchor => {
      const pChild = pChildren[anchor.pIndex]
      return !(
        (anchor.yChild instanceof Y.XmlText && pChild instanceof Array) ||
        (anchor.yChild instanceof Y.XmlElement && !(pChild instanceof Array))
      )
    })
  ) {
    return false
  }
  const movedNodes = findMovedNodes(yChildren, pChildren, anchors, meta)
  const ranges = getRangesBetweenAnchors(anchors, yChildren.length, pChildren.length)
  ranges.forEach((range, index) => {
    const { yStart, yEnd, pStart, pEnd } = matchEqualEnds(yChildren, pChildren, range, meta)
    reconcileUnanchoredChildren(
      y,
      yDomFragment,
      pChildren,
      yChildren,
      yStart,
      yEnd,
      pStart,
      pEnd,
      meta,
      updateFragment,
      movedNodes,
    )
    if (index < anchors.length) {
      const { yChild, pIndex } = anchors[index]
      updateMatchingYChild(y, yChild, pChildren[pIndex], meta, updateFragment)
    }
  })
  return true
}
