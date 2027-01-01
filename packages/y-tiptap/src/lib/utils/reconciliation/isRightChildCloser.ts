import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { Node } from 'prosemirror-model'
import type * as Y from 'yjs'
import { computeChildEqualityFactor } from './computeChildEqualityFactor.js'
import { mappedIdentity } from './mappedIdentity.js'

/** Checks if the right pair of children matches better than the left pair. */
export const isRightChildCloser = (
  leftY: Y.XmlElement,
  leftP: Node,
  rightY: Y.XmlElement,
  rightP: Node,
  meta: BindingMetadata,
) => {
  const left = computeChildEqualityFactor(leftY, leftP, meta)
  const right = computeChildEqualityFactor(rightY, rightP, meta)

  // Mapped child identity is stronger evidence than equal content when choosing a side.
  if (left.foundMappedChild !== right.foundMappedChild) {
    return right.foundMappedChild
  }

  return (
    left.equalityFactor < right.equalityFactor ||
    // Keep an unchanged block, also when it is empty
    mappedIdentity(meta.mapping.get(rightY), rightP)
  )
}
