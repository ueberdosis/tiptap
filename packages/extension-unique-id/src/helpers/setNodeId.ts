import type { Transaction } from '@tiptap/pm/state'
import { AttrStep } from '@tiptap/pm/transform'

// Returns false instead of throwing when ProseMirror rejects the node's content or its parent's
export function setNodeId(tr: Transaction, pos: number, attributeName: string, id: unknown) {
  return !tr.maybeStep(new AttrStep(pos, attributeName, id)).failed
}
