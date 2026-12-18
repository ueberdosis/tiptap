import { createStyleTag } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { EditorState, Transaction } from '@tiptap/core/pm/state'
import { Plugin, PluginKey } from '@tiptap/core/pm/state'
import { cellAround, columnResizingPluginKey, TableMap } from '@tiptap/core/pm/tables'
import type { EditorView } from '@tiptap/core/pm/view'
import { Decoration, DecorationSet } from '@tiptap/core/pm/view'

import type { RowHeight } from './rowHeight.js'
import { MISSING_SLOT } from '../table/utilities/missingSlot.js'
import { findCellContent } from '../utils/cellContent.js'
import { normalizeRowHeight } from './rowHeight.js'
import { ROW_EXACT_HEIGHT_PROPERTY } from './rowHeightProperties.js'
import { ROW_RESIZE_PREVIEW_ATTRIBUTE } from './rowResizePreviewAttribute.js'

// Keeps a row tall enough to grab its handle again.
const MIN_ROW_HEIGHT = 10

// `scrollHeight` is rounded to whole pixels, so a row dragged to its content height stays
// at least that height instead of clipping half a pixel.
const ROUNDING_TOLERANCE = 1

// A click that moves the pointer by this many pixels or fewer is no drag.
const CLICK_TOLERANCE = 2

// The main button, in `MouseEvent.button` and as its bit in `MouseEvent.buttons`.
const PRIMARY_BUTTON = 0
const PRIMARY_BUTTONS = 1

type WindowListeners = { add: () => void; remove: () => void }

// The window listeners of the drag in progress. They come off with the plugin view, so an
// editor destroyed mid-drag leaves none behind. A reconfigured state destroys the plugin
// views and creates them again, and the new view puts them back on, so the drag goes on.
// A plugin removed mid-drag loses its state, so when it comes back the drag is over.
const dragListeners = new WeakMap<EditorView, WindowListeners>()

/**
 * The HTML attribute of a table whose rows may be dragged smaller than their content (the
 * table's `rowResizeBelowContent` attribute).
 */
export const ROW_RESIZE_BELOW_CONTENT_ATTRIBUTE = 'data-tt-row-resize-below-content'

const PREVIEW_PROPERTY = '--tt-table-row-resize-height'

// The row shows the dragged height through an attribute and a property on the editor, not
// through a style decoration on the row: ProseMirror removes a decoration's style
// properties from the element when the decoration goes, and with them the row's own height.
// `!important` beats the row's inline height, and for `atLeast` an exact height a stylesheet
// gives the row, as the saved `atLeast` row does.
const PREVIEW_STYLE = `.ProseMirror tr[${ROW_RESIZE_PREVIEW_ATTRIBUTE}] {
  height: var(${PREVIEW_PROPERTY}) !important;
}

.ProseMirror tr[${ROW_RESIZE_PREVIEW_ATTRIBUTE}="exact"] {
  ${ROW_EXACT_HEIGHT_PROPERTY}: var(${PREVIEW_PROPERTY}) !important;
}

.ProseMirror tr[${ROW_RESIZE_PREVIEW_ATTRIBUTE}="atLeast"] {
  ${ROW_EXACT_HEIGHT_PROPERTY}: none !important;
}`

export interface RowResizingOptions {
  /**
   * How close to the bottom edge of a cell, in pixels, the pointer has to be to grab it.
   * @default 5
   */
  handleWidth?: number

  /**
   * Whether to add the small stylesheet that shows the dragged height while dragging.
   * Without it, the row changes when the pointer is released.
   * @default true
   */
  injectCSS?: boolean

  /**
   * A nonce for the added stylesheet, for a Content Security Policy.
   */
  injectNonce?: string
}

type Dragging = {
  /** The row's height when the drag started, without its borders. */
  startHeight: number
  /** The height the row's content needs, or `null` when no cell clips. */
  contentHeight: number | null
  /** How far the pointer moved since, in pixels. */
  offset: number
}

type RowResizeState = {
  /** The position of the row whose bottom edge the handle is on, or -1. */
  activeRow: number
  dragging: Dragging | null
}

type RowResizeMeta = { setActiveRow: number } | { setDragging: Dragging | null }

export const rowResizingPluginKey = new PluginKey<RowResizeState>('rowResizing')

/**
 * The height a dragged row gets. As in Word, an exact row stays exact and any other row
 * becomes at least the dragged height. A row dragged below the height of its content
 * becomes exact, so it is clipped, when `contentHeight` is given.
 *
 * @param current - The row's height before the drag.
 * @param height - The dragged height in pixels.
 * @param contentHeight - The height the row's content needs, in pixels. Only given when a
 *   row may be dragged smaller than its content (the table's `rowResizeBelowContent`).
 */
export function draggedRowHeight(
  current: unknown,
  height: number,
  contentHeight: number | null = null,
): Exclude<RowHeight, { rule: 'auto' }> {
  const value = Math.round(Math.max(MIN_ROW_HEIGHT, height))
  const cutsContent = contentHeight !== null && value < contentHeight - ROUNDING_TOLERANCE
  const rule = normalizeRowHeight(current)?.rule === 'exact' || cutsContent ? 'exact' : 'atLeast'

  return { rule, value }
}

/**
 * Lets a row be resized by dragging the bottom edge of its cells.
 *
 * While the pointer is near an edge, every cell that ends in that row gets a
 * `div.row-resize-handle` and the editor gets the class `row-resize-cursor`. While dragging,
 * the row shows the new height, and the release writes it to the row's `rowHeight` in one
 * transaction. A double click on the edge sets the row's `rowHeight` to `null`.
 */
export function rowResizing({
  handleWidth = 5,
  injectCSS = true,
  injectNonce,
}: RowResizingOptions = {}): Plugin {
  return new Plugin<RowResizeState>({
    key: rowResizingPluginKey,
    state: {
      init: () => ({ activeRow: -1, dragging: null }),
      apply: (tr, previous) => applyMeta(tr, previous),
    },
    view: editorView => {
      if (injectCSS && typeof document !== 'undefined') {
        createStyleTag(PREVIEW_STYLE, injectNonce, 'table-row-resizing')
      }

      if (rowResizingPluginKey.getState(editorView.state)?.dragging) {
        dragListeners.get(editorView)?.add()
      } else {
        dragListeners.delete(editorView)
      }

      return {
        // A drag whose row was deleted ends without a release. Its window listeners go
        // with it, or the next move over another row's edge would go on with it there.
        update: (view, previousState) => {
          const before = rowResizingPluginKey.getState(previousState)
          const now = rowResizingPluginKey.getState(view.state)

          if (before?.dragging && now?.activeRow === -1) {
            dragListeners.get(view)?.remove()
            dragListeners.delete(view)
          }

          if (!view.editable && now && now.activeRow > -1) {
            setMeta(view, { setActiveRow: -1 })
          }
        },
        destroy: () => dragListeners.get(editorView)?.remove(),
      }
    },
    props: {
      attributes: state => editorAttributes(state),
      decorations: state => drawHandles(state),
      handleDOMEvents: {
        mousemove: (view, event) => {
          endLostDrag(view)
          updateHandle(view, event, handleWidth)

          return false
        },
        mouseleave: view => {
          const resizeState = rowResizingPluginKey.getState(view.state)

          if (resizeState && resizeState.activeRow > -1 && !resizeState.dragging) {
            setMeta(view, { setActiveRow: -1 })
          }

          return false
        },
        mousedown: (view, event) => startDrag(view, event, handleWidth),
        dblclick: (view, event) => resetHeight(view, event, handleWidth),
      },
    },
  })
}

function applyMeta(tr: Transaction, previous: RowResizeState): RowResizeState {
  const meta = tr.getMeta(rowResizingPluginKey) as RowResizeMeta | undefined

  if (meta && 'setActiveRow' in meta) {
    return { activeRow: meta.setActiveRow, dragging: null }
  }

  if (meta && 'setDragging' in meta) {
    return { ...previous, dragging: meta.setDragging }
  }

  if (previous.activeRow > -1 && tr.docChanged) {
    const activeRow = mapRow(tr, previous.activeRow)

    return activeRow > -1 ? { ...previous, activeRow } : { activeRow: -1, dragging: null }
  }

  return previous
}

/**
 * The position of a row after `tr`, or -1 when the row was deleted.
 *
 * Mapped from inside the row: the position before it counts as deleted also when only the
 * row's attributes change, and a row inserted right above lands at that position. A deleted
 * row would map to the row after it, which the drag must not resize. Mapped to the right
 * first, so an attribute change keeps the row, then to the left, so a cell inserted at the
 * start of the row keeps it too.
 */
function mapRow(tr: Transaction, rowPos: number): number {
  for (const assoc of [1, -1]) {
    const inside = tr.mapping.mapResult(rowPos + 1, assoc)

    if (!inside.deleted && tr.doc.nodeAt(inside.pos - 1)?.type.spec.tableRole === 'row') {
      return inside.pos - 1
    }
  }

  return -1
}

function setMeta(view: EditorView, meta: RowResizeMeta) {
  view.dispatch(view.state.tr.setMeta(rowResizingPluginKey, meta))
}

// The row whose bottom edge is under the pointer, or -1.
function findRowAtEdge(view: EditorView, event: MouseEvent, handleWidth: number): number {
  const target = event.target instanceof Element ? event.target.closest('td, th') : null

  if (!target || !view.dom.contains(target)) {
    return -1
  }

  const $cell = cellAround(view.state.doc.resolve(view.posAtDOM(target, 0)))

  if (!$cell) {
    return -1
  }

  const table = $cell.node(-1)
  const tableStart = $cell.start(-1)
  const rect = TableMap.get(table).findCell($cell.pos - tableStart)

  // The zone reaches `handleWidth` to both sides of the edge, as for columns. The line a
  // stylesheet draws sits on the edge, so its lower half is over the next row's cells.
  // In a row lower than twice the zone, both zones reach the pointer, and the nearer edge
  // wins. The top edge of the first row resizes nothing, so it never wins.
  const { top, bottom } = target.getBoundingClientRect()
  const toBottom = Math.abs(bottom - event.clientY)
  const toTop = rect.top > 0 ? Math.abs(event.clientY - top) : Infinity
  const atBottom = toBottom <= handleWidth && toBottom <= toTop
  const atTop = !atBottom && toTop <= handleWidth

  if (!atBottom && !atTop) {
    return -1
  }

  // The row whose bottom edge it is: this cell's last row, or the row above its top edge.
  const edgeRow = atBottom ? rect.bottom - 1 : rect.top - 1
  let rowPos = -1

  table.forEach((_row, offset, index) => {
    if (index === edgeRow) {
      rowPos = tableStart + offset
    }
  })

  return rowPos
}

function updateHandle(view: EditorView, event: MouseEvent, handleWidth: number) {
  const resizeState = rowResizingPluginKey.getState(view.state)

  if (!view.editable || !resizeState || resizeState.dragging) {
    return
  }

  const activeRow = findRowAtEdge(view, event, handleWidth)

  if (activeRow !== resizeState.activeRow) {
    setMeta(view, { setActiveRow: activeRow })
  }
}

// How far the rendered height of a row may be from its stored height, in pixels, and still
// be that height: the borders of the cells add a pixel or two.
const BORDER_TOLERANCE = 2

/**
 * The height a drag starts from, as the row's `height` style would set it. A row that
 * renders at its stored height starts from that, so repeated drags do not grow it by its
 * borders. Any other row starts from its rendered height without its cell borders.
 */
function measureRowHeight(row: HTMLElement, stored: unknown): number {
  const rendered = row.getBoundingClientRect().height
  const height = normalizeRowHeight(stored)

  if (height && height.rule !== 'auto' && Math.abs(rendered - height.value) <= BORDER_TOLERANCE) {
    return height.value
  }

  const cell = row.querySelector(':scope > td, :scope > th') as HTMLElement | null

  return rendered - (cell ? cell.offsetHeight - cell.clientHeight : 0)
}

/**
 * The height the tallest cell of a row needs for all its content, padding included, or
 * `null` when no cell clips (`clipToRowHeight` is off). A cell that spans rows is never
 * clipped, so it does not count.
 */
function measureContentHeight(row: HTMLElement): number | null {
  let tallest: number | null = null

  row.querySelectorAll<HTMLTableCellElement>(':scope > td, :scope > th').forEach(cell => {
    const content = findCellContent(cell)

    if (cell.rowSpan > 1 || content === cell) {
      return
    }

    const style = getComputedStyle(cell)
    const padding =
      (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0)

    tallest = Math.max(tallest ?? 0, content.scrollHeight + padding)
  })

  return tallest
}

// The content height a drag may go below, read from the table's current
// `rowResizeBelowContent`, which can change mid-drag.
function contentLimit(doc: PMNode, rowPos: number, contentHeight: number | null): number | null {
  return doc.resolve(rowPos).parent.attrs.rowResizeBelowContent === true ? contentHeight : null
}

function isSameHeight(current: unknown, next: RowHeight): boolean {
  return JSON.stringify(normalizeRowHeight(current)) === JSON.stringify(next)
}

// The row whose edge is under the pointer of a press or double click, as the plugin state has
// it afterwards. The handle drawn on hover can be stale, since content that scrolls under a
// still pointer sends no `mousemove`, so the press moves or removes it.
function rowAtPress(view: EditorView, event: MouseEvent, handleWidth: number): number {
  endLostDrag(view)

  const resizeState = rowResizingPluginKey.getState(view.state)

  if (!view.editable || !resizeState || resizeState.dragging) {
    return -1
  }

  const activeRow = findRowAtEdge(view, event, handleWidth)

  if (activeRow !== resizeState.activeRow) {
    const before = view.state

    setMeta(view, { setActiveRow: activeRow })

    // A transaction filter rejected the move, so the handle is still on the old row.
    if (view.state === before) {
      return -1
    }
  }

  // A transaction listener can change the document in reply, and the row with it.
  return rowResizingPluginKey.getState(view.state)?.activeRow ?? -1
}

/**
 * Ends a drag that lost its window listeners, which happens when a transaction filter
 * rejected its end. The filter may allow it now, so the next pointer event tries again.
 */
function endLostDrag(view: EditorView) {
  if (rowResizingPluginKey.getState(view.state)?.dragging && !dragListeners.has(view)) {
    setMeta(view, { setDragging: null })
  }
}

// On the corner of a cell, the column's handle wins.
function isColumnHandleActive(state: EditorState): boolean {
  return (columnResizingPluginKey.getState(state)?.activeHandle ?? -1) > -1
}

function startDrag(view: EditorView, event: MouseEvent, handleWidth: number): boolean {
  // Only the main button drags.
  if (event.button !== PRIMARY_BUTTON || isColumnHandleActive(view.state)) {
    return false
  }

  const activeRow = rowAtPress(view, event, handleWidth)

  if (activeRow < 0) {
    return false
  }

  const rowDOM = view.nodeDOM(activeRow)
  const startRow = view.state.doc.nodeAt(activeRow)

  if (!(rowDOM instanceof HTMLElement) || !startRow) {
    return false
  }

  const startY = event.clientY
  const startHeight = measureRowHeight(rowDOM, startRow.attrs.rowHeight)
  const contentHeight = measureContentHeight(rowDOM)
  const offsetAt = (clientY: number) => Math.max(MIN_ROW_HEIGHT - startHeight, clientY - startY)
  const win = view.dom.ownerDocument.defaultView ?? window
  // Where the pointer last was with the button held. A button released outside the window
  // sends no `mouseup`, and the move that comes back in is no longer part of the drag.
  let heldY = startY

  // Only the main button drags, so another button pressed or released on the way is no end.
  const move = (pointer: MouseEvent) => {
    if (!(pointer.buttons & PRIMARY_BUTTONS)) {
      finish(heldY)

      return
    }

    heldY = pointer.clientY
    setMeta(view, { setDragging: { startHeight, contentHeight, offset: offsetAt(heldY) } })
  }

  const release = (pointer: MouseEvent) => {
    if (pointer.button === PRIMARY_BUTTON) {
      finish(pointer.clientY)
    }
  }

  const listeners: WindowListeners = {
    add: () => {
      win.addEventListener('mouseup', release)
      win.addEventListener('mousemove', move)
    },
    remove: () => {
      win.removeEventListener('mouseup', release)
      win.removeEventListener('mousemove', move)
    },
  }

  const finish = (clientY: number) => {
    listeners.remove()
    dragListeners.delete(view)

    // The drag ends in a transaction of its own, so it ends also when a transaction filter
    // rejects the height. When a filter rejects this end itself, the drag stays set without
    // its listeners, and `endLostDrag()` ends it on the next pointer event.
    setMeta(view, { setDragging: null })

    // Read after the end, since a transaction listener can change the document in reply.
    const { activeRow: row } = rowResizingPluginKey.getState(view.state) ?? { activeRow: -1 }
    const rowNode = row > -1 ? view.state.doc.nodeAt(row) : null
    const height = rowNode
      ? draggedRowHeight(
          rowNode.attrs.rowHeight,
          startHeight + offsetAt(clientY),
          contentLimit(view.state.doc, row, contentHeight),
        )
      : null

    // A click on the handle is no drag, so an auto row stays auto.
    const moved = Math.abs(clientY - startY) > CLICK_TOLERANCE

    if (rowNode && height && moved && !isSameHeight(rowNode.attrs.rowHeight, height)) {
      view.dispatch(view.state.tr.setNodeAttribute(row, 'rowHeight', height))
    }
  }

  // On before the drag starts: a transaction listener that deletes the row in reply to the
  // start ends the drag right away, and the listeners have to be there to come off.
  dragListeners.set(view, listeners)
  listeners.add()
  setMeta(view, { setDragging: { startHeight, contentHeight, offset: 0 } })

  // A transaction filter can reject the start, and a listener can end the drag at once. The
  // press was on the handle all the same, so it starts no text or cell selection.
  if (!rowResizingPluginKey.getState(view.state)?.dragging) {
    listeners.remove()
    dragListeners.delete(view)
  }

  event.preventDefault()

  return true
}

// A double click on the handle gives the row back its height from the content. The two
// clicks before it are no drag, so they change nothing.
function resetHeight(view: EditorView, event: MouseEvent, handleWidth: number): boolean {
  if (isColumnHandleActive(view.state)) {
    return false
  }

  const activeRow = rowAtPress(view, event, handleWidth)

  if (activeRow < 0) {
    return false
  }

  const row = view.state.doc.nodeAt(activeRow)

  if (row && row.attrs.rowHeight !== null) {
    view.dispatch(view.state.tr.setNodeAttribute(activeRow, 'rowHeight', null))
  }

  event.preventDefault()

  return true
}

function editorAttributes(state: EditorState): Record<string, string> {
  const resizeState = rowResizingPluginKey.getState(state)

  if (!resizeState || resizeState.activeRow < 0) {
    return {}
  }

  const row = state.doc.nodeAt(resizeState.activeRow)

  if (!resizeState.dragging || !row) {
    return { class: 'row-resize-cursor' }
  }

  const { startHeight, contentHeight, offset } = resizeState.dragging
  const limit = contentLimit(state.doc, resizeState.activeRow, contentHeight)
  const { value } = draggedRowHeight(row.attrs.rowHeight, startHeight + offset, limit)

  return { class: 'row-resize-cursor', style: `${PREVIEW_PROPERTY}: ${value}px` }
}

function drawHandles(state: EditorState): DecorationSet | null {
  const resizeState = rowResizingPluginKey.getState(state)

  if (!resizeState || resizeState.activeRow < 0) {
    return null
  }

  const row = state.doc.nodeAt(resizeState.activeRow)

  if (!row) {
    return null
  }

  const $row = state.doc.resolve(resizeState.activeRow)
  const table = $row.parent
  const tableStart = $row.start()
  const map = TableMap.get(table)
  const rowIndex = $row.index()
  const decorations: Decoration[] = []
  const drawn = new Set<number>()

  for (let col = 0; col < map.width; col += 1) {
    const cellPos = map.map[rowIndex * map.width + col]

    // Every cell that ends in this row, once, including one that spans down into it. A cell
    // that also holds the slot below spans past this row.
    const below = rowIndex + 1 < map.height ? map.map[(rowIndex + 1) * map.width + col] : -1

    // A short row that is not repaired yet has no cell in its last slots.
    if (cellPos === MISSING_SLOT || drawn.has(cellPos) || below === cellPos) {
      continue
    }

    drawn.add(cellPos)

    const cell = table.nodeAt(cellPos) as PMNode
    const handle = document.createElement('div')

    handle.className = 'row-resize-handle'
    decorations.push(Decoration.widget(tableStart + cellPos + cell.nodeSize - 1, handle))
  }

  if (resizeState.dragging) {
    // The rule shows live, so a row dragged below its content is clipped while dragging.
    const { startHeight, contentHeight, offset } = resizeState.dragging
    const limit = contentLimit(state.doc, resizeState.activeRow, contentHeight)
    const { rule } = draggedRowHeight(row.attrs.rowHeight, startHeight + offset, limit)

    decorations.push(
      Decoration.node(resizeState.activeRow, resizeState.activeRow + row.nodeSize, {
        [ROW_RESIZE_PREVIEW_ATTRIBUTE]: rule,
      }),
    )
  }

  return DecorationSet.create(state.doc, decorations)
}
