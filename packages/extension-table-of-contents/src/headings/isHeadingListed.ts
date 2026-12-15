import type { Node as PMNode } from '@tiptap/pm/model'

import { LISTED_ATTRIBUTE } from '../attributes.js'

/**
 * Tells whether a heading asks to be in the outline.
 * @param node The heading node.
 * @returns `false` only when the heading was left out with `setHeadingListed`.
 * @example isHeadingListed(node) // true
 */
export function isHeadingListed(node: PMNode): boolean {
  return node.attrs[LISTED_ATTRIBUTE] !== false
}
