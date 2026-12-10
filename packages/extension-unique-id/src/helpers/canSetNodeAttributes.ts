import type { Node as PMNode } from '@tiptap/pm/model'

import { type ContentValidator, createContentValidator } from './createContentValidator.js'

// ProseMirror rebuilds the node to change attributes, so its content and its parent's must match the schema
export function canSetNodeAttributes(
  doc: PMNode,
  pos: number,
  hasValidContent: ContentValidator = createContentValidator(),
): boolean {
  const node = doc.nodeAt(pos)

  if (!node) {
    return false
  }

  const { parent } = doc.resolve(pos)

  return hasValidContent(parent) && hasValidContent(node)
}
