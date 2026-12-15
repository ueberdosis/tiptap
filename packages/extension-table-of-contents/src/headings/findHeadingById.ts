import type { Node as PMNode } from '@tiptap/pm/model'

import { ANCHOR_ID_ATTRIBUTE } from '../attributes.js'

/**
 * Finds the node that carries an outline ID.
 * @param doc The document to search.
 * @param id The ID from `data-toc-id`.
 * @returns The first node with that ID and its position, or `null`.
 */
export function findHeadingById(doc: PMNode, id: string): { node: PMNode; pos: number } | null {
  let found: { node: PMNode; pos: number } | null = null

  if (id === '') {
    return null
  }

  doc.descendants((node, pos) => {
    if (found) {
      return false
    }

    if (node.attrs[ANCHOR_ID_ATTRIBUTE] === id) {
      found = { node, pos }

      return false
    }

    return true
  })

  return found
}
