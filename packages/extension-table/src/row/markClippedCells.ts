// Measuring and marking share the plugin's state, so they stay in one file.
import { Plugin, PluginKey } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

import { findCellContent } from '../utils/cellContent.js'
import { normalizeRowHeight } from './rowHeight.js'
import { ROW_STYLE_EXACT_HEIGHT_PROPERTY } from './rowHeightProperties.js'

export const markClippedCellsPluginKey = new PluginKey<DecorationSet>('markClippedCells')

// `scrollHeight` is rounded to whole pixels, the clip height is not.
const ROUNDING_TOLERANCE = 1

/**
 * Whether the content of a cell is taller than its clip height. The clip height is read
 * from the wrapper's `max-height`, so it is the one the stylesheet applies. A wrapper that
 * clips nothing right now, for example a cell a stylesheet expands while it is edited,
 * gives `undefined`, and the cell keeps its last result.
 */
function isClipped(content: HTMLElement): boolean | undefined {
  const clipHeight = Number.parseFloat(getComputedStyle(content).maxHeight)

  if (Number.isNaN(clipHeight)) {
    return undefined
  }

  return content.scrollHeight > clipHeight + ROUNDING_TOLERANCE
}

// A row without a height of its own is exact when a table style gives it one.
function hasStyleExactHeight(row: Element): boolean {
  const value = getComputedStyle(row).getPropertyValue(ROW_STYLE_EXACT_HEIGHT_PROPERTY).trim()

  return value !== '' && value !== 'none' && value !== 'initial'
}

/**
 * Measures the cells of every row that can be exact and returns the positions of those
 * whose content is clipped. A row without a height of its own can be exact through a table
 * style, which only the wrapper's computed `max-height` shows. Calls `observe` with each element whose size can
 * change what is clipped.
 */
function findClippedCells(
  view: EditorView,
  wasClipped: (pos: number) => boolean,
  observe: (element: Element) => void,
): number[] {
  const clipped: number[] = []

  view.state.doc.descendants((node, pos) => {
    if (node.isTextblock) {
      return false
    }

    if (node.type.spec.tableRole !== 'row') {
      return true
    }

    // A row's own at least or auto height turns off a style's exact height.
    const height = normalizeRowHeight(node.attrs.height)
    const rowDOM = view.nodeDOM(pos)

    if (
      height ? height.rule !== 'exact' : !(rowDOM instanceof Element && hasStyleExactHeight(rowDOM))
    ) {
      return true
    }

    node.forEach((cell, offset) => {
      const cellPos = pos + 1 + offset
      const dom = view.nodeDOM(cellPos)

      // A cell that spans rows is not clipped (see `renderCellContent`).
      if (cell.attrs.rowspan > 1 || !(dom instanceof HTMLElement)) {
        return
      }

      const content = findCellContent(dom)

      if (content === dom) {
        return
      }

      // The wrapper keeps its clipped size when its content grows, so watch the content.
      // Watch the wrapper too, for a stylesheet that shows the whole cell on hover.
      observe(content)
      Array.from(content.children).forEach(observe)

      if (isClipped(content) ?? wasClipped(cellPos)) {
        clipped.push(cellPos)
      }
    })

    return true
  })

  return clipped
}

/**
 * Marks each cell whose content is cut off by `clipToRowHeight` with `data-tt-clipped`, so
 * a stylesheet can show that there is more, for example with a fade. Cells in rows with an
 * exact height of their own or from a table style are marked. A cell that spans rows is
 * never clipped.
 *
 * Cells are measured after every change of the document and whenever their content
 * changes size, for example when a column gets narrower or a font loads.
 */
export function markClippedCells(): Plugin<DecorationSet> {
  return new Plugin<DecorationSet>({
    key: markClippedCellsPluginKey,
    state: {
      init: () => DecorationSet.empty,
      apply(tr, decorations) {
        const clipped: number[] | undefined = tr.getMeta(markClippedCellsPluginKey)

        if (!clipped) {
          return decorations.map(tr.mapping, tr.doc)
        }

        return DecorationSet.create(
          tr.doc,
          clipped.map(pos =>
            Decoration.node(pos, pos + tr.doc.nodeAt(pos)!.nodeSize, { 'data-tt-clipped': '' }),
          ),
        )
      },
    },
    props: {
      decorations: state => markClippedCellsPluginKey.getState(state),
    },
    view(view) {
      let frame: number | null = null
      const observer =
        typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => schedule())
      // An observer reports each element once when it starts to watch it, so watching the
      // same elements anew after every measurement would measure again in every frame.
      let observed = new Set<Element>()

      const measure = () => {
        frame = null

        const current = markClippedCellsPluginKey.getState(view.state) ?? DecorationSet.empty
        const before = new Set(current.find().map(decoration => decoration.from))
        const seen = new Set<Element>()
        const clipped = findClippedCells(
          view,
          pos => before.has(pos),
          element => seen.add(element),
        )

        seen.forEach(element => !observed.has(element) && observer?.observe(element))
        observed.forEach(element => !seen.has(element) && observer?.unobserve(element))
        observed = seen

        if (clipped.length === before.size && clipped.every(pos => before.has(pos))) {
          return
        }

        view.dispatch(
          view.state.tr.setMeta(markClippedCellsPluginKey, clipped).setMeta('addToHistory', false),
        )
      }

      // Measured in the next frame: layout is done by then, and the view may not dispatch
      // while it updates.
      const schedule = () => {
        if (frame === null) {
          frame = requestAnimationFrame(measure)
        }
      }

      schedule()

      return {
        update(_, previousState) {
          if (view.state.doc !== previousState.doc) {
            schedule()
          }
        },
        destroy() {
          if (frame !== null) {
            cancelAnimationFrame(frame)
          }

          observer?.disconnect()
        },
      }
    },
  })
}
