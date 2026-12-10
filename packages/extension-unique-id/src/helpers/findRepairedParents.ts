import type { Range } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { Mapping } from '@tiptap/pm/transform'

// Returns where the children start of each ancestor the change made valid
export function findRepairedParents(
  oldDoc: PMNode,
  newDoc: PMNode,
  mapping: Mapping,
  oldRanges: Range[],
): number[] {
  const repaired = new Set<number>()
  // Check each node once, even when many ranges share ancestors
  const validity = new Map<PMNode, boolean>()
  const hasValidContent = (node: PMNode) => {
    if (!validity.has(node)) {
      validity.set(node, node.type.validContent(node.content))
    }
    return validity.get(node) === true
  }

  oldRanges
    .flatMap(range => [range.from, range.to])
    .forEach(oldPos => {
      const $old = oldDoc.resolve(oldPos)

      for (let depth = 0; depth <= $old.depth; depth += 1) {
        const oldNode = $old.node(depth)

        if (hasValidContent(oldNode)) {
          continue
        }

        // Map the start of its content so an insert at the very start stays inside
        const mapped = mapping.mapResult($old.start(depth), -1)
        const $new = newDoc.resolve(mapped.pos)

        if (mapped.deleted || $new.parent.type !== oldNode.type || $new.parentOffset !== 0) {
          continue
        }

        if (hasValidContent($new.parent)) {
          repaired.add(mapped.pos)
        }
      }
    })

  return Array.from(repaired)
}
