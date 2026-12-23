import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { MappedChildAnchor } from '../../../types/MappedChildAnchor.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type * as PModel from 'prosemirror-model'
import type * as Y from 'yjs'

/** Returns the unchanged nodes whose Yjs child could not keep its place. */
export const findMovedNodes = (
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  anchors: MappedChildAnchor[],
  meta: BindingMetadata,
) => {
  const movedNodes = new Set<PModel.Node | PModel.Node[]>()
  yChildren.forEach(yChild => {
    const mapped = meta.mapping.get(yChild)
    if (mapped) {
      movedNodes.add(mapped)
    }
  })
  anchors.forEach(({ pIndex }) => movedNodes.delete(pChildren[pIndex]))
  return movedNodes
}
