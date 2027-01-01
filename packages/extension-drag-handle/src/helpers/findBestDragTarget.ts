import type { Node as PMNode } from '@tiptap/pm/model'
import type { EditorView } from '@tiptap/pm/view'

import type { NormalizedNestedOptions } from '../types/options.js'
import { getDragCandidates } from './getDragCandidates.js'

/**
 * Represents a drag target with its node, position, and DOM element.
 */
export interface DragTarget {
  /** The ProseMirror node */
  node: PMNode

  /** The absolute position in the document */
  pos: number

  /** The corresponding DOM element */
  dom: HTMLElement
}

// Over the lower half of a block atom, `pos` is the position after it, so use the atom itself
function getHoveredPos(doc: PMNode, posInfo: { pos: number; inside: number }): number {
  if (posInfo.inside < 0) {
    return posInfo.pos
  }

  const insideNode = doc.nodeAt(posInfo.inside)

  return insideNode?.isAtom && !insideNode.isInline ? posInfo.inside : posInfo.pos
}

/**
 * Finds the best drag target at the given coordinates using the scoring system.
 *
 * @param view - The editor view
 * @param coords - The cursor coordinates
 * @param options - The normalized nested options
 * @returns The best drag target, or null if none found
 */
export function findBestDragTarget(
  view: EditorView,
  coords: { x: number; y: number },
  options: NormalizedNestedOptions,
): DragTarget | null {
  // Validate coordinates are finite numbers to prevent DOM errors
  if (!Number.isFinite(coords.x) || !Number.isFinite(coords.y)) {
    return null
  }

  // ProseMirror expects { left, top } format for coordinates
  const posInfo = view.posAtCoords({ left: coords.x, top: coords.y })

  if (!posInfo) {
    return null
  }

  const { doc } = view.state
  const hoveredPos = getHoveredPos(doc, posInfo)
  const candidates = getDragCandidates(view, hoveredPos, options, coords)

  if (candidates.length === 0) {
    return null
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score
    }

    return b.depth - a.depth
  })

  const winner = candidates[0]

  if (!winner.dom) {
    return null
  }

  return {
    node: winner.node,
    pos: winner.pos,
    dom: winner.dom,
  }
}
