import type { Node as PMNode } from '@tiptap/core/pm/model'
import { Plugin, PluginKey } from '@tiptap/core/pm/state'
import { columnResizingPluginKey, TableMap } from '@tiptap/core/pm/tables'
import type { EditorView } from '@tiptap/core/pm/view'

import { applyColumnStyles } from './applyColumnStyles.js'
import { toColumnMinWidths } from './columnMinWidths.js'
import { findTableElement } from './findTableElement.js'
import { getContentWidth } from './getContentWidth.js'
import { getColumnStyles } from './getColumnStyles.js'
import { getColumnWidths } from './getColumnWidths.js'
import { getRelativeShares } from './getRelativeShares.js'
import { getRelativeWidth } from './getRelativeWidth.js'
import { resizeRelativeColumns } from './resizeRelativeColumns.js'
import { writeColumnWidths } from './writeColumnWidths.js'

const relativeColumnResizingPluginKey = new PluginKey('relativeColumnResizing')

type ActiveDrag = {
  /** Ends the drag without writing widths. */
  cancel: () => void
  addListeners: () => void
  removeListeners: () => void
}

const activeDrags = new WeakMap<EditorView, ActiveDrag>()

export interface RelativeColumnResizingOptions {
  /**
   * The narrowest a column may be dragged, in pixels.
   */
  cellMinWidth: number
}

/**
 * Resizes the columns of tables that have a relative width.
 *
 * prosemirror-tables' `columnResizing` starts a drag from the stored pixel width and renders
 * the table at the sum of its columns while dragging. In a relative table the stored widths
 * are proportions, so the table would jump. This plugin takes over the drag for those tables
 * and leaves every other table to `columnResizing`, whose resize handle it uses. Register it
 * before `columnResizing`. A relative table whose container it cannot measure does not resize.
 */
export function relativeColumnResizing({ cellMinWidth }: RelativeColumnResizingOptions): Plugin {
  return new Plugin({
    key: relativeColumnResizingPluginKey,
    view: editorView => {
      // A reconfigured state recreates this view mid-drag. The drag goes on.
      const drag = activeDrags.get(editorView)

      if (!columnResizingPluginKey.getState(editorView.state)?.dragging) {
        activeDrags.delete(editorView)
      } else if (!editorView.editable) {
        drag?.cancel()
      } else {
        drag?.addListeners()
      }

      return {
        // A read-only editor keeps its widths, as with row resizing.
        update: view => {
          if (!view.editable) {
            activeDrags.get(view)?.cancel()
          }
        },
        destroy: () => activeDrags.get(editorView)?.removeListeners(),
      }
    },
    props: {
      handleDOMEvents: {
        mousedown: (view, event) => startDrag(view, event, cellMinWidth),
      },
    },
  })
}

type DragTarget = {
  table: PMNode
  tablePos: number
  column: number
}

// The table and column of the resize handle `columnResizing` currently shows.
function findDragTarget(view: EditorView): DragTarget | null {
  const resizeState = columnResizingPluginKey.getState(view.state)

  if (!resizeState || resizeState.activeHandle < 0) {
    return null
  }

  const $cell = view.state.doc.resolve(resizeState.activeHandle)
  const cell = $cell.nodeAfter

  if (!cell) {
    return null
  }

  const table = $cell.node(-1)
  const tableStart = $cell.start(-1)
  const column = TableMap.get(table).colCount($cell.pos - tableStart) + cell.attrs.colspan - 1

  return { table, tablePos: tableStart - 1, column }
}

function startDrag(view: EditorView, event: MouseEvent, cellMinWidth: number): boolean {
  const resizeState = columnResizingPluginKey.getState(view.state)

  if (!view.editable || !resizeState || resizeState.dragging) {
    return false
  }

  const target = findDragTarget(view)
  const width = target && getRelativeWidth(target.table)

  if (!target || width === null) {
    return false
  }

  const tableElement = findTableElement(view, target.tablePos)
  const colgroup = tableElement?.querySelector('colgroup')
  const containerWidth = tableElement?.parentElement
    ? getContentWidth(tableElement.parentElement)
    : 0

  // `columnResizing` would write pixel widths into the proportions, so the table would jump.
  // Without a measured container and table, nothing resizes.
  if (!tableElement || !colgroup || !containerWidth || !tableElement.offsetWidth) {
    event.preventDefault()

    return true
  }

  // Start from the rendered widths, so the stored proportions become pixels again
  // and the column follows the pointer.
  const startWidths = getColumnWidths(target.table)
  const stored = getRelativeShares(startWidths)
  const scale = tableElement.offsetWidth / stored.reduce((total, width) => total + width, 0)
  const widths = stored.map(width => width * scale)
  const startX = event.clientX

  const resize = (pointer: MouseEvent) =>
    resizeRelativeColumns({
      widths,
      column: target.column,
      delta: pointer.clientX - startX,
      minWidth: cellMinWidth,
      width,
      containerWidth,
    })

  const win = view.dom.ownerDocument.defaultView ?? window

  const move = (pointer: MouseEvent) => {
    if (!pointer.buttons) {
      finish(pointer)

      return
    }

    const result = resize(pointer)

    applyColumnStyles(
      colgroup as HTMLTableColElement,
      tableElement,
      getColumnStyles(result.widths, toColumnMinWidths(cellMinWidth), result.width),
      false,
    )
  }

  const addListeners = () => {
    win.addEventListener('mouseup', finish)
    win.addEventListener('mousemove', move)
  }

  const removeListeners = () => {
    win.removeEventListener('mouseup', finish)
    win.removeEventListener('mousemove', move)
  }

  const stop = () => {
    removeListeners()
    activeDrags.delete(view)
  }

  // Ending the drag redraws the table from its stored widths, which drops the preview.
  const cancel = () => {
    stop()
    view.dispatch(view.state.tr.setMeta(columnResizingPluginKey, { setDragging: null }))
  }

  const finish = (pointer: MouseEvent) => {
    if (!view.editable) {
      cancel()

      return
    }

    stop()

    const tr = view.state.tr.setMeta(columnResizingPluginKey, { setDragging: null })
    const current = findDragTarget(view)

    // Widths that changed during the drag, through collaboration for example, stay.
    // The drag started from the old ones and would undo the change. Only the first row is
    // compared, since a column normally has the same `colwidth` in every row.
    const unchanged = (table: PMNode) =>
      getRelativeWidth(table) === width && isEqual(getColumnWidths(table), startWidths)

    if (pointer.clientX !== startX && current && unchanged(current.table)) {
      const { widths: next, width: nextWidth } = resize(pointer)

      writeColumnWidths(tr, current.table, current.tablePos, next, nextWidth)
    }

    view.dispatch(tr)
  }

  // Registered before the start, so a read-only switch it triggers can cancel it.
  activeDrags.set(view, { cancel, addListeners, removeListeners })
  addListeners()

  view.dispatch(
    view.state.tr.setMeta(columnResizingPluginKey, {
      setDragging: { startX, startWidth: widths[target.column] },
    }),
  )

  // A filtered or cancelled start leaves nothing to drag.
  if (!columnResizingPluginKey.getState(view.state)?.dragging) {
    stop()
  }

  event.preventDefault()

  return true
}

function isEqual(a: Array<number | undefined>, b: Array<number | undefined>): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index])
}
