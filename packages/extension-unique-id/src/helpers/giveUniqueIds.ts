import type { NodeWithPos } from '@tiptap/core'
import type { Transaction } from '@tiptap/pm/state'

import type { UniqueIDOptions } from '../unique-id.js'
import { setNodeId } from './setNodeId.js'

// Gives a new ID to each node without one or sharing one, keeping IDs on nodes that can't change
export function giveUniqueIds(
  tr: Transaction,
  nodes: NodeWithPos[],
  { attributeName, generateID }: Pick<UniqueIDOptions, 'attributeName' | 'generateID'>,
) {
  const holders = new Map<string, NodeWithPos>()

  nodes.forEach(nodeWithPos => {
    const id = nodeWithPos.node.attrs[attributeName]

    if (id !== null && !holders.has(id)) {
      holders.set(id, nodeWithPos)
      return
    }

    if (setNodeId(tr, nodeWithPos.pos, attributeName, generateID(nodeWithPos))) {
      return
    }

    // This node can't change, so the earlier holder gives up the ID
    const holder = id === null ? undefined : holders.get(id)

    if (holder && setNodeId(tr, holder.pos, attributeName, generateID(holder))) {
      holders.set(id, nodeWithPos)
    }
  })
}
