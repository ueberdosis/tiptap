import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type { MappedChildAnchor } from '../../../types/MappedChildAnchor.js'
import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { findSharedChildAnchors } from './findSharedChildAnchors.js'
import { getRangesBetweenAnchors } from './getRangesBetweenAnchors.js'
import { keepOrderedAnchors } from './keepOrderedAnchors.js'
import { mappedIdentity } from './mappedIdentity.js'

export const findMappedChildAnchors = (
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  meta: BindingMetadata,
) => {
  const pChildIndices = new Map<PModel.Node | PModel.Node[], number>()
  pChildren.forEach((pChild, index) => {
    if (!pChildIndices.has(pChild)) {
      pChildIndices.set(pChild, index)
    }
  })
  const candidates: MappedChildAnchor[] = []
  yChildren.forEach((yChild, yIndex) => {
    const mapped = meta.mapping.get(yChild)
    const pIndex = mapped === undefined ? undefined : pChildIndices.get(mapped)
    if (pIndex !== undefined && mappedIdentity(mapped, pChildren[pIndex])) {
      candidates.push({ yIndex, pIndex, yChild })
    }
  })
  const anchors = keepOrderedAnchors(candidates)
  // Typing changes one child, which needs no search
  if (Math.max(yChildren.length, pChildren.length) - anchors.length < 2) {
    return anchors
  }
  return getRangesBetweenAnchors(anchors, yChildren.length, pChildren.length).flatMap(
    (range, index) => [
      ...findSharedChildAnchors(yChildren, pChildren, range, meta),
      ...anchors.slice(index, index + 1),
    ],
  )
}
