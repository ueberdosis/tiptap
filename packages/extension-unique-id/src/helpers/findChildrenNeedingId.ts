import type { NodeWithPos } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'

/**
 * Finds the direct children of the node whose content starts at `start` that
 * have no ID, or share one with an earlier sibling.
 */
export function findChildrenNeedingId(
  doc: PMNode,
  start: number,
  types: string[],
  attributeName: string,
): NodeWithPos[] {
  const { parent } = doc.resolve(start)
  const seen = new Set<string>()
  const children: NodeWithPos[] = []

  parent.forEach((node, offset) => {
    if (!types.includes(node.type.name)) {
      return
    }

    const id = node.attrs[attributeName]

    if (id === null || seen.has(id)) {
      children.push({ node, pos: start + offset })
      return
    }

    seen.add(id)
  })

  return children
}
