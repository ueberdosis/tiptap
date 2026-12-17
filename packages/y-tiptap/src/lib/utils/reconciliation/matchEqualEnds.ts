import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { ChildRange } from '../../../types/ChildRange.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type * as Y from 'yjs'
import { equalYTypePNode } from './equalYTypePNode.js'
import { mappedIdentity } from './mappedIdentity.js'

/** Maps equal children at both ends of a range and returns the range that is left. */
export const matchEqualEnds = (
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  { yStart, yEnd, pStart, pEnd }: ChildRange,
  meta: BindingMetadata,
): ChildRange => {
  const matchChild = (yIndex: number, pIndex: number) => {
    const yChild = yChildren[yIndex]
    const pChild = pChildren[pIndex]
    if (mappedIdentity(meta.mapping.get(yChild), pChild)) {
      return true
    }
    if (!equalYTypePNode(yChild, pChild, meta.mapping)) {
      return false
    }
    meta.mapping.set(yChild, pChild)
    return true
  }

  while (yStart < yEnd && pStart < pEnd && matchChild(yStart, pStart)) {
    yStart += 1
    pStart += 1
  }
  while (yStart < yEnd && pStart < pEnd && matchChild(yEnd - 1, pEnd - 1)) {
    yEnd -= 1
    pEnd -= 1
  }
  return { yStart, yEnd, pStart, pEnd }
}
