import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type * as PModel from 'prosemirror-model'
import type * as Y from 'yjs'

/** Checks if a mapped child may sit at another index, which only the anchor search can match. */
export const mayHaveMovedChildren = (
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  meta: BindingMetadata,
) => {
  let changedNode: PModel.Node | PModel.Node[] | undefined

  for (let index = 0; index < yChildren.length; index++) {
    const mapped = meta.mapping.get(yChildren[index])

    if (mapped === undefined || mapped === pChildren[index]) {
      continue
    }

    // A keystroke changes one child. Leave bigger changes to the anchor search.
    if (changedNode) {
      return true
    }

    changedNode = mapped
  }

  return changedNode !== undefined && pChildren.includes(changedNode)
}
