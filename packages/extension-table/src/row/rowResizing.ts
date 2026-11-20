import { createStyleTag } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { cellAround, TableMap } from '@tiptap/pm/tables'
import type { EditorView } from '@tiptap/pm/view'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

import type { RowHeight } from './rowHeight.js'
import { normalizeRowHeight } from './rowHeight.js'
import { ROW_EXACT_HEIGHT_PROPERTY } from './rowHeightProperties.js'

// Keeps a row tall enough to grab its handle again.
const MIN_ROW_HEIGHT = 10

const PREVIEW_ATTRIBUTE = 'data-row-resize-preview'
const PREVIEW_PROPERTY = '--tt-table-row-resize-height'

// The row shows the dragged height through an attribute and a property on the editor, not
// through a style decoration on the row: ProseMirror removes a decoration's style
// properties from the element when the decoration goes, and with them the row's own height.
// `!important` beats the row's inline height.
const PREVIEW_STYLE = `.ProseMirror tr[${PREVIEW_ATTRIBUTE}] {
  height: var(${PREVIEW_PROPERTY}) !important;
}

.ProseMirror tr[${PREVIEW_ATTRIBUTE}="exact"] {
  ${ROW_EXACT_HEIGHT_PROPERTY}: var(${PREVIEW_PROPERTY}) !important;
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
 * The height a dragged row gets, as Word does it: an exact row stays exact, any other row
 * becomes at least the dragged height.
 *
 * @param current - The row's height before the drag.
 * @param height - The dragged height in pixels.
 */
export function draggedRowHeight(
  current: unknown,
  height: number,
): Exclude<RowHeight, { rule: 'auto' }> {
  const rule = normalizeRowHeight(current)?.rule === 'exact' ? 'exact' : 'atLeast'

  return { rule, value: Math.round(Math.max(MIN_ROW_HEIGHT, height)) }
}

/**
 * Lets a row be resized by dragging the bottom edge of its cells.
 *
 * While the pointer is near an edge, every cell that ends in that row gets a
 * `div.row-resize-handle` and the editor gets the class `row-resize-cursor`. While dragging,
 * the row shows the new height, and the release writes it to the row's `height` in one
 * transaction. A double click on the edge sets the row's `height` to `null`.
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
    view: () => {
      if (injectCSS && typeof document !== 'undefined') {
        createStyleTag(PREVIEW_STYLE, injectNonce, 'table-row-resizing')
      }

      return {}
    },
    props: {
      attributes: state => editorAttributes(state),
      decorations: state => drawHandles(state),
      handleDOMEvents: {
        mousemove: (view, event) => {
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
        mousedown: (view, event) => startDrag(view, event),
        dblclick: (view, event) => resetHeight(view, event),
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
    const activeRow = tr.mapping.map(previous.activeRow, -1)
    const row = tr.doc.nodeAt(activeRow)

    return row?.type.spec.tableRole === 'row'
      ? { ...previous, activeRow }
      : { activeRow: -1, dragging: null }
  }

  return previous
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

  const { bottom } = target.getBoundingClientRect()

  if (bottom - event.clientY > handleWidth || event.clientY > bottom) {
    return -1
  }

  const $cell = cellAround(view.state.doc.resolve(view.posAtDOM(target, 0)))

  if (!$cell) {
    return -1
  }

  const table = $cell.node(-1)
  const tableStart = $cell.start(-1)
  const lastRow = TableMap.get(table).findCell($cell.pos - tableStart).bottom - 1
  let rowPos = -1

  table.forEach((_row, offset, index) => {
    if (index === lastRow) {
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

function isSameHeight(current: unknown, next: RowHeight): boolean {
  return JSON.stringify(normalizeRowHeight(current)) === JSON.stringify(next)
}

function startDrag(view: EditorView, event: MouseEvent): boolean {
  const resizeState = rowResizingPluginKey.getState(view.state)

  if (!view.editable || !resizeState || resizeState.activeRow < 0 || resizeState.dragging) {
    return false
  }

  const rowDOM = view.nodeDOM(resizeState.activeRow)
  const startRow = view.state.doc.nodeAt(resizeState.activeRow)

  if (!(rowDOM instanceof HTMLElement) || !startRow) {
    return false
  }

  const startY = event.clientY
  const startHeight = measureRowHeight(rowDOM, startRow.attrs.height)
  const offsetAt = (pointer: MouseEvent) =>
    Math.max(MIN_ROW_HEIGHT - startHeight, pointer.clientY - startY)
  const win = view.dom.ownerDocument.defaultView ?? window

  const move = (pointer: MouseEvent) => {
    if (!pointer.buttons) {
      finish(pointer)

      return
    }

    setMeta(view, { setDragging: { startHeight, offset: offsetAt(pointer) } })
  }

  const finish = (pointer: MouseEvent) => {
    win.removeEventListener('mouseup', finish)
    win.removeEventListener('mousemove', move)

    const { activeRow } = rowResizingPluginKey.getState(view.state) ?? { activeRow: -1 }
    const row = activeRow > -1 ? view.state.doc.nodeAt(activeRow) : null
    const tr = view.state.tr.setMeta(rowResizingPluginKey, { setDragging: null })

    const height = row ? draggedRowHeight(row.attrs.height, startHeight + offsetAt(pointer)) : null

    // A click on the handle is no drag, so an auto row stays auto.
    if (row && height && pointer.clientY !== startY && !isSameHeight(row.attrs.height, height)) {
      tr.setNodeAttribute(activeRow, 'height', height)
    }

    view.dispatch(tr)
  }

  setMeta(view, { setDragging: { startHeight, offset: 0 } })
  win.addEventListener('mouseup', finish)
  win.addEventListener('mousemove', move)
  event.preventDefault()

  return true
}

// A double click on the handle gives the row back its height from the content. The two
// clicks before it are no drag, so they change nothing.
function resetHeight(view: EditorView, event: MouseEvent): boolean {
  const resizeState = rowResizingPluginKey.getState(view.state)

  if (!view.editable || !resizeState || resizeState.activeRow < 0 || resizeState.dragging) {
    return false
  }

  const row = view.state.doc.nodeAt(resizeState.activeRow)

  if (row && row.attrs.height !== null) {
    view.dispatch(view.state.tr.setNodeAttribute(resizeState.activeRow, 'height', null))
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

  const { startHeight, offset } = resizeState.dragging
  const { value } = draggedRowHeight(row.attrs.height, startHeight + offset)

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

    // Every cell that ends in this row, once, including one that spans down into it.
    if (drawn.has(cellPos) || map.findCell(cellPos).bottom !== rowIndex + 1) {
      continue
    }

    drawn.add(cellPos)

    const cell = table.nodeAt(cellPos) as PMNode
    const handle = document.createElement('div')

    handle.className = 'row-resize-handle'
    decorations.push(Decoration.widget(tableStart + cellPos + cell.nodeSize - 1, handle))
  }

  if (resizeState.dragging) {
    const { rule } = draggedRowHeight(row.attrs.height, 0)

    decorations.push(
      Decoration.node(resizeState.activeRow, resizeState.activeRow + row.nodeSize, {
        [PREVIEW_ATTRIBUTE]: rule,
      }),
    )
  }

  return DecorationSet.create(state.doc, decorations)
}
