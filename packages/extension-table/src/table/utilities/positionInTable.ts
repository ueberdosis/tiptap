import type { Node as PMNode } from '@tiptap/pm/model'

/**
 * A position inside the table at `pos`, or `null` when `pos` is not in the document. A node
 * view's `getPos()` gives the position of the table itself, which is just before it, so that
 * one moves one step inside.
 */
export function positionInTable(doc: PMNode, pos: number): number | null {
  if (!Number.isInteger(pos) || pos < 0 || pos > doc.content.size) {
    return null
  }

  return doc.nodeAt(pos)?.type.spec.tableRole === 'table' ? pos + 1 : pos
}
