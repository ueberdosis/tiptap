import { posToDOMRect } from '@tiptap/core'
import { AllSelection, Selection } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

type Coords = ReturnType<EditorView['coordsAtPos']>

// Hidden content, such as closed details, measures as zeros
const isRendered = ({ top, bottom, left, right }: Coords) =>
  [top, bottom, left, right].some(value => value !== 0)

/**
 * Measures a selection. Select all leaves out the space above the first line and below the last.
 * It keeps the full block width, so a short last line does not move the menu sideways.
 */
export function getSelectionRect(view: EditorView, selection: Selection): DOMRect {
  const blocks = posToDOMRect(view, selection.from, selection.to)

  if (!(selection instanceof AllSelection)) {
    return blocks
  }

  const { doc } = view.state
  const start = view.coordsAtPos(Selection.atStart(doc).from)
  const end = view.coordsAtPos(Selection.atEnd(doc).to, -1)

  const first = isRendered(start) ? start : { top: blocks.top, bottom: blocks.top }
  const last = isRendered(end) ? end : { top: blocks.bottom, bottom: blocks.bottom }

  const top = Math.min(first.top, last.top)
  const bottom = Math.max(first.bottom, last.bottom)

  return new DOMRect(blocks.left, top, blocks.width, bottom - top)
}
