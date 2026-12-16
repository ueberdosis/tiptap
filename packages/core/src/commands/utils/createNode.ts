import type { Attrs, Fragment, Node as ProseMirrorNode, NodeType } from '@tiptap/core/pm/model'

/** Creates a node when its content and required attributes are valid. */
export function createNode(
  type: NodeType,
  content: Fragment,
  attrs?: Attrs | null,
): ProseMirrorNode | null {
  if (!type.validContent(content)) {
    return null
  }

  try {
    return type.create(attrs, content)
  } catch {
    return null
  }
}
