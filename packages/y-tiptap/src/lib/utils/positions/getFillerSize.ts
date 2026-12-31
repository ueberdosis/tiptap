import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'

/** Size of the filled children, which are the extra leading children of a drawn node. */
export const getFillerSize = (yType: unknown, node: unknown) => {
  if (!(yType instanceof Y.XmlElement) || !(node instanceof PModel.Node) || node.inlineContent) {
    return 0
  }
  let size = 0
  for (let index = 0; index < node.childCount - yType._length; index++) {
    size += node.child(index).nodeSize
  }
  return size
}
