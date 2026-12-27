import type { EditorView } from '@tiptap/pm/view'

import type { NormalizedNestedOptions } from '../types/options.js'
import { normalizeEdgeDetection } from './edgeDetection.js'
import type { DragTarget } from './findBestDragTarget.js'
import { getDragCandidates } from './getDragCandidates.js'

const ignoreEdges = normalizeEdgeDetection('none')

export function findAllowedDragTarget(
  view: EditorView,
  pos: number,
  options: NormalizedNestedOptions,
): DragTarget | null {
  const node = view.state.doc.nodeAt(pos)

  // Merging or deleting the node can leave text, an inline node or nothing here
  if (!node || node.isInline) {
    return null
  }

  const target = getDragCandidates(
    view,
    node.isAtom ? pos : pos + 1,
    { ...options, edgeDetection: ignoreEdges },
    { x: 0, y: 0 },
  )
    // Keep the hovered node over its children
    .filter(candidate => candidate.pos <= pos)
    .sort((a, b) => b.depth - a.depth)[0]

  if (!target?.dom) {
    return null
  }

  return { node: target.node, pos: target.pos, dom: target.dom }
}
