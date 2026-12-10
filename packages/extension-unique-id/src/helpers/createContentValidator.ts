import type { Node as PMNode } from '@tiptap/pm/model'

export type ContentValidator = (node: PMNode) => boolean

// Remember each node's result, since nodes never change
export function createContentValidator(): ContentValidator {
  const results = new WeakMap<PMNode, boolean>()

  return node => {
    const cached = results.get(node)

    if (cached !== undefined) {
      return cached
    }

    const valid = node.type.validContent(node.content)
    results.set(node, valid)
    return valid
  }
}
