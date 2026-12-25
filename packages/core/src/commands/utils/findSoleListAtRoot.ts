import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { Selection } from '@tiptap/pm/state'

import { isList } from '../../helpers/isList.js'
import type { Extensions } from '../../types.js'

/** The list that is the only top-level node, when the selection covers the whole document. */
export function findSoleListAtRoot(
  doc: ProseMirrorNode,
  selection: Selection,
  extensions: Extensions,
) {
  const isAllSelection = selection.from === 0 && selection.to === doc.content.size
  const node = doc.childCount === 1 ? doc.firstChild : null

  return isAllSelection && node && isList(node.type.name, extensions)
    ? { node, pos: 0, depth: 0 }
    : null
}
