import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type * as Y from 'yjs'
import { mappedIdentity } from './mappedIdentity.js'

/** Counts the children at the start and end that are still mapped to their node. */
export const countMappedEdges = (
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  meta: BindingMetadata,
) => {
  const count = Math.min(yChildren.length, pChildren.length)
  const isMapped = (yIndex: number, pIndex: number) =>
    mappedIdentity(meta.mapping.get(yChildren[yIndex]), pChildren[pIndex])
  let left = 0
  let right = 0

  while (left < count && isMapped(left, left)) {
    left += 1
  }

  while (
    left + right < count &&
    isMapped(yChildren.length - right - 1, pChildren.length - right - 1)
  ) {
    right += 1
  }

  return { left, right }
}
