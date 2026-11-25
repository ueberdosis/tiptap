// The wrapper is rendered and parsed here together, so both sides agree on its marker.
import type { DOMOutputSpec } from '@tiptap/pm/model'

import { CELL_PADDING_PROPERTIES } from '../cell/cellPadding.js'
import { ROW_EXACT_HEIGHT_VALUE } from '../row/rowHeightProperties.js'

const CELL_CONTENT_ATTRIBUTE = 'data-tt-cell-content'

// A cell grows with its content whatever its height, so only an inner element can hold a
// row at an exact height. Without an exact height, `calc` is invalid and `max-height` stays
// `none`. `clip` and not `hidden`, because ProseMirror scrolls any scroll container to show
// the caret, which would shift the visible text up. `flow-root` keeps the margins of the
// content inside the wrapper, where they count towards the clipped height. A cell keeps
// them inside anyway, so the layout of other rows does not change.
const WRAPPER_STYLE = 'display: flow-root'
const CLIP_STYLE = [
  WRAPPER_STYLE,
  `max-height: calc(${ROW_EXACT_HEIGHT_VALUE} - var(${CELL_PADDING_PROPERTIES.top}, 0px) - var(${CELL_PADDING_PROPERTIES.bottom}, 0px))`,
  'overflow-y: clip',
].join('; ')

/**
 * Renders the content of a cell, inside the wrapper that clips it in a row with an exact
 * height when `clipToRowHeight` is on.
 *
 * A cell that spans rows gets the wrapper without clipping. It inherits the height of its
 * first row only, and CSS cannot add up the heights of the rows it spans.
 */
export function renderCellContent(clipToRowHeight: boolean, rowspan: number): DOMOutputSpec | 0 {
  if (!clipToRowHeight) {
    return 0
  }

  return [
    'div',
    { [CELL_CONTENT_ATTRIBUTE]: '', style: rowspan > 1 ? WRAPPER_STYLE : CLIP_STYLE },
    0,
  ]
}

/**
 * Finds the element that holds a cell's content: the wrapper when the HTML has one, so a
 * cell parses the same with and without `clipToRowHeight`.
 */
export function findCellContent(cell: Node): HTMLElement {
  const element = cell as HTMLElement
  const wrapper = Array.from(element.children).find(child =>
    child.hasAttribute(CELL_CONTENT_ATTRIBUTE),
  )

  return (wrapper as HTMLElement | undefined) ?? element
}
