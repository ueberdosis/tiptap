import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { computeChildEqualityFactor } from './computeChildEqualityFactor.js'
import { matchNodeName } from './matchNodeName.js'

type ChildPair = {
  yChild: Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText
  pChild: NormalizedPNodeContent[number]
}

type ElementPair = {
  yChild: Y.XmlElement<{ [key: string]: string }>
  pChild: PModel.Node
}

const isElementPair = (pair: ChildPair): pair is ElementPair =>
  pair.yChild instanceof Y.XmlElement && matchNodeName(pair.yChild, pair.pChild)

/** Returns the pair whose element can be updated with the least change, if there is one. */
export const chooseChildPair = (left: ChildPair, right: ChildPair, meta: BindingMetadata) => {
  if (!isElementPair(left)) {
    return isElementPair(right) ? right : undefined
  }

  if (!isElementPair(right)) {
    return left
  }

  const equalityLeft = computeChildEqualityFactor(left.yChild, left.pChild, meta)
  const equalityRight = computeChildEqualityFactor(right.yChild, right.pChild, meta)

  // Mapped child identity is stronger evidence than equal content when choosing a side.
  if (equalityLeft.foundMappedChild !== equalityRight.foundMappedChild) {
    return equalityLeft.foundMappedChild ? left : right
  }

  return equalityLeft.equalityFactor < equalityRight.equalityFactor ? right : left
}
