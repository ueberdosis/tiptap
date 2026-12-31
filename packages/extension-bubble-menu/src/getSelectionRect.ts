import { posToDOMRect } from '@tiptap/core'
import type { Selection } from '@tiptap/pm/state'
import { AllSelection } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

// Hidden content, such as closed details, measures as zeros
const isRendered = ({ top, bottom, left, right }: DOMRect) =>
  [top, bottom, left, right].some(value => value !== 0)

// Measure every textblock and atom, as columns and cells can sit side by side
function getContentRects(view: EditorView, from: number, to: number): DOMRect[] {
  const rects: DOMRect[] = []

  view.state.doc.nodesBetween(from, to, (node, pos) => {
    if (node.isText) {
      return false
    }

    if (node.isAtom) {
      rects.push(posToDOMRect(view, pos, pos + node.nodeSize))
      return false
    }

    if (node.isTextblock) {
      rects.push(posToDOMRect(view, pos + 1, pos + node.nodeSize - 1))
    }

    return true
  })

  return rects.filter(isRendered)
}

export function getSelectionRect(view: EditorView, selection: Selection): DOMRect {
  const { from, to } = selection
  const blockRect = posToDOMRect(view, from, to)
  const { childCount, firstChild, lastChild } = view.state.doc

  if (!(selection instanceof AllSelection) || !firstChild || !lastChild) {
    return blockRect
  }

  const firstRects = getContentRects(view, from, from + firstChild.nodeSize)
  const lastRects =
    childCount === 1 ? firstRects : getContentRects(view, to - lastChild.nodeSize, to)

  const contentTop = firstRects.length ? Math.min(...firstRects.map(rect => rect.top)) : -Infinity
  const contentBottom = lastRects.length
    ? Math.max(...lastRects.map(rect => rect.bottom))
    : Infinity

  // Stay inside the blocks, as a scrolled block has lines outside its box
  const top = Math.max(blockRect.top, contentTop)
  const bottom = Math.min(blockRect.bottom, contentBottom)

  // Keep the block width, so a short last line does not move the menu sideways
  return new DOMRect(blockRect.left, top, blockRect.width, bottom - top)
}
