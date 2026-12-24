import type * as PModel from 'prosemirror-model'

/** Content offset of the first textblock, or null. */
export const getFirstTextOffset = (node: PModel.Node) => {
  let offset: number | null = null
  node.descendants((child, pos) => {
    if (offset === null && child.isTextblock) offset = pos + 1
    return offset === null
  })
  return offset
}
