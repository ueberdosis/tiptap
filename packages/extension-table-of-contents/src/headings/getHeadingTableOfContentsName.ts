import type { Node as PMNode } from '@tiptap/pm/model'

import { TABLE_OF_CONTENTS_NAME_ATTRIBUTE } from '../attributes.js'

/**
 * Reads the name an outline shows for a heading instead of its text.
 * @param node The heading node.
 * @returns The name, or `undefined` when the outline uses the heading's text.
 * @example getHeadingTableOfContentsName(node) // 'Sampling'
 */
export function getHeadingTableOfContentsName(node: PMNode): string | undefined {
  const name = node.attrs[TABLE_OF_CONTENTS_NAME_ATTRIBUTE]

  return typeof name === 'string' && name !== '' ? name : undefined
}
