import type { Node as PMNode, ResolvedPos } from '@tiptap/pm/model'
import type { EditorView } from '@tiptap/pm/view'

import type { NormalizedNestedOptions } from '../types/options.js'
import type { DragHandleRule, RuleContext } from '../types/rules.js'
import { defaultRules } from './defaultRules.js'
import { calculateScore } from './scoring.js'

interface DragCandidate {
  node: PMNode
  pos: number
  depth: number
  score: number
  dom: HTMLElement | null
}

/**
 * Checks if any ancestor at or above the given depth is in the allowed list.
 *
 * @param $pos - The resolved position
 * @param depth - The current depth being checked
 * @param allowedTypes - The list of allowed node type names
 * @returns True if any ancestor is in the allowed list
 */
function hasAncestorOfType($pos: ResolvedPos, depth: number, allowedTypes: string[]): boolean {
  const ancestorDepths = Array.from({ length: depth }, (_, i) => depth - 1 - i)

  return ancestorDepths.some(d => allowedTypes.includes($pos.node(d).type.name))
}

export function getDragCandidates(
  view: EditorView,
  pos: number,
  options: NormalizedNestedOptions,
  coords: { x: number; y: number },
): DragCandidate[] {
  const $pos = view.state.doc.resolve(pos)

  const rules: DragHandleRule[] = []

  if (options.defaultRules) {
    rules.push(...defaultRules)
  }

  rules.push(...options.rules)

  // Start from depth 1 to exclude the doc node (depth 0) which should never be draggable
  const depthLevels = Array.from({ length: $pos.depth }, (_, i) => $pos.depth - i)

  const candidates = depthLevels
    .map(depth => {
      const node = $pos.node(depth)
      const nodePos = $pos.before(depth)

      if (options.allowedContainers && depth > 0) {
        const inAllowedContainer = hasAncestorOfType($pos, depth, options.allowedContainers)

        if (!inAllowedContainer) {
          return null
        }
      }

      const parent = depth > 0 ? $pos.node(depth - 1) : null
      const index = depth > 0 ? $pos.index(depth - 1) : 0
      const siblingCount = parent ? parent.childCount : 1

      const context: RuleContext = {
        node,
        pos: nodePos,
        depth,
        parent,
        index,
        isFirst: index === 0,
        isLast: index === siblingCount - 1,
        $pos,
        view,
      }

      const score = calculateScore(context, rules, options.edgeDetection, coords)

      if (score < 0) {
        return null
      }

      const dom = view.nodeDOM(nodePos) as HTMLElement | null

      return { node, pos: nodePos, depth, score, dom }
    })
    .filter((candidate): candidate is NonNullable<typeof candidate> => candidate !== null)

  // Atom/leaf nodes (e.g. images) are not ancestors of $pos — they sit at $pos.nodeAfter.
  // The depth loop above only walks ancestor nodes, so these are missed entirely.
  // Check for a nodeAfter and evaluate it as an additional candidate.
  const nodeAfter = $pos.nodeAfter

  if (nodeAfter && nodeAfter.isAtom && !nodeAfter.isInline) {
    const nodePos = pos
    const depth = $pos.depth + 1
    const parent = $pos.parent
    const index = $pos.index()
    const siblingCount = parent.childCount

    let inAllowedContainer = true

    if (options.allowedContainers) {
      inAllowedContainer = hasAncestorOfType($pos, depth, options.allowedContainers)
    }

    if (inAllowedContainer) {
      const context: RuleContext = {
        node: nodeAfter,
        pos: nodePos,
        depth,
        parent,
        index,
        isFirst: index === 0,
        isLast: index === siblingCount - 1,
        $pos,
        view,
      }

      const score = calculateScore(context, rules, options.edgeDetection, coords)

      if (score >= 0) {
        const dom = view.nodeDOM(nodePos) as HTMLElement | null

        if (dom) {
          candidates.push({ node: nodeAfter, pos: nodePos, depth, score, dom })
        }
      }
    }
  }

  return candidates
}
