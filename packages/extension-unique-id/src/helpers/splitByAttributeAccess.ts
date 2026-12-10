import type { NodeWithPos, Predicate } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'

import { createContentValidator } from './createContentValidator.js'

// Same rule as `canSetNodeAttributes`, but checks each parent once
export function splitByAttributeAccess(
  doc: PMNode,
  predicate: Predicate,
): { writable: NodeWithPos[]; locked: NodeWithPos[] } {
  const writable: NodeWithPos[] = []
  const locked: NodeWithPos[] = []
  const hasValidContent = createContentValidator()

  doc.descendants((node, pos, parent) => {
    if (!predicate(node)) {
      return
    }

    if (hasValidContent(parent ?? doc) && hasValidContent(node)) {
      writable.push({ node, pos })
    } else {
      locked.push({ node, pos })
    }
  })

  return { writable, locked }
}
