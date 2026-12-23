import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { ChildRange } from '../../../types/ChildRange.js'
import type { MappedChildAnchor } from '../../../types/MappedChildAnchor.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { keepOrderedAnchors } from './keepOrderedAnchors.js'
import { matchNodeName } from './matchNodeName.js'

const indexParents = (pChildren: NormalizedPNodeContent, { pStart, pEnd }: ChildRange) => {
  const parents = new Map<PModel.Node, number | null>()
  for (let pIndex = pStart; pIndex < pEnd; pIndex++) {
    const pChild = pChildren[pIndex]
    if (pChild instanceof Array) {
      continue
    }
    // A child with several parents does not show where it came from
    new Set(pChild.children).forEach(child =>
      parents.set(child, parents.has(child) ? null : pIndex),
    )
  }
  return parents
}

const countSharedChildren = (
  yChild: Y.XmlElement,
  pChildren: NormalizedPNodeContent,
  parents: Map<PModel.Node, number | null>,
  meta: BindingMetadata,
) => {
  const counts = new Map<number, number>()
  yChild.toArray().forEach(child => {
    const mapped = meta.mapping.get(child)
    const pIndex = mapped instanceof Array || !mapped ? undefined : parents.get(mapped)
    if (pIndex != null && matchNodeName(yChild, pChildren[pIndex])) {
      counts.set(pIndex, (counts.get(pIndex) ?? 0) + 1)
    }
  })
  return counts
}

/** Pairs each changed element in a range with the node that kept most of its children. */
export const findSharedChildAnchors = (
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  range: ChildRange,
  meta: BindingMetadata,
) => {
  const { yStart, yEnd, pStart, pEnd } = range
  // A single pair needs no search
  if (yStart === yEnd || pStart === pEnd || (yEnd - yStart === 1 && pEnd - pStart === 1)) {
    return []
  }

  const parents = indexParents(pChildren, range)
  const bestByNode = new Map<number, { anchor: MappedChildAnchor; shared: number }>()
  for (let yIndex = yStart; yIndex < yEnd; yIndex++) {
    const yChild = yChildren[yIndex]
    if (!(yChild instanceof Y.XmlElement)) {
      continue
    }
    const counts = [...countSharedChildren(yChild, pChildren, parents, meta)]
    if (counts.length === 0) {
      continue
    }
    const [pIndex, shared] = counts.reduce((best, entry) => (entry[1] > best[1] ? entry : best))
    if (shared > (bestByNode.get(pIndex)?.shared ?? 0)) {
      bestByNode.set(pIndex, { anchor: { yIndex, pIndex, yChild }, shared })
    }
  }

  const candidates = [...bestByNode.values()].map(({ anchor }) => anchor)
  return keepOrderedAnchors(candidates.sort((first, second) => first.yIndex - second.yIndex))
}
