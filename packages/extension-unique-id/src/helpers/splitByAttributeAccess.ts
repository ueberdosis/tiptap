import type { NodeWithPos, Predicate } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'

/**
 * Finds the nodes matching `predicate` and splits them by whether their
 * attributes can be changed, like `canSetNodeAttributes`, in one pass.
 */
export function splitByAttributeAccess(
  doc: PMNode,
  predicate: Predicate,
): { writable: NodeWithPos[]; locked: NodeWithPos[] } {
  const writable: NodeWithPos[] = []
  const locked: NodeWithPos[] = []
  // Cache per parent so siblings don't re-check the same content
  const validity = new Map<PMNode, boolean>()

  const hasValidContent = (node: PMNode): boolean => {
    const cached = validity.get(node)

    if (cached !== undefined) {
      return cached
    }

    const valid = node.type.validContent(node.content)
    validity.set(node, valid)
    return valid
  }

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
