import type { Range } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { Mapping } from '@tiptap/pm/transform'

/**
 * Finds the ancestors of `oldRange` whose content broke the schema before a
 * change and matches it after, so their children can be updated again.
 *
 * @returns The position of each repaired parent's first child in `newDoc`.
 */
export function findRepairedParents(
  oldDoc: PMNode,
  newDoc: PMNode,
  mapping: Mapping,
  oldRange: Range,
): number[] {
  const repaired = new Set<number>()

  ;[oldRange.from, oldRange.to].forEach(oldPos => {
    const $old = oldDoc.resolve(oldPos)

    for (let depth = 0; depth <= $old.depth; depth += 1) {
      const oldNode = $old.node(depth)

      if (oldNode.type.validContent(oldNode.content)) {
        continue
      }

      // Map the start of its content so an insert at the very start stays inside
      const mapped = mapping.mapResult($old.start(depth), -1)
      const $new = newDoc.resolve(mapped.pos)
      const newNode = $new.parent

      if (mapped.deleted || newNode.type !== oldNode.type || $new.parentOffset !== 0) {
        continue
      }

      if (newNode.type.validContent(newNode.content)) {
        repaired.add(mapped.pos)
      }
    }
  })

  return Array.from(repaired)
}
