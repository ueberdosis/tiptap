import type { NodeWithPos } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'

// Returns the writable children without an ID or with one a sibling already holds
export function findChildrenNeedingId(
  doc: PMNode,
  start: number,
  types: string[],
  attributeName: string,
  canChange: (pos: number) => boolean,
): NodeWithPos[] {
  const { parent } = doc.resolve(start)
  const seen = new Set<string>()
  const writable: NodeWithPos[] = []
  const children: NodeWithPos[] = []

  parent.forEach((node, offset) => {
    const pos = start + offset

    if (!types.includes(node.type.name)) {
      return
    }

    if (canChange(pos)) {
      writable.push({ node, pos })
      return
    }

    // Reserve IDs that can't change so a writable sibling gives them up
    if (node.attrs[attributeName] !== null) {
      seen.add(node.attrs[attributeName])
    }
  })

  writable.forEach(child => {
    const id = child.node.attrs[attributeName]

    if (id === null || seen.has(id)) {
      children.push(child)
      return
    }

    seen.add(id)
  })

  return children
}
