// Measuring and marking share the plugin's state, so they stay in one file.
import type { Node as PMNode } from '@tiptap/core/pm/model'
import { Plugin, PluginKey } from '@tiptap/core/pm/state'
import type { EditorView } from '@tiptap/core/pm/view'
import { Decoration, DecorationSet } from '@tiptap/core/pm/view'

import { findCellContent } from '../utils/cellContent.js'
import { normalizeRowHeight } from './rowHeight.js'
import { ROW_STYLE_EXACT_HEIGHT_PROPERTY } from './rowHeightProperties.js'
import { ROW_RESIZE_PREVIEW_ATTRIBUTE } from './rowResizePreviewAttribute.js'
import { rowResizingPluginKey } from './rowResizing.js'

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

function isExactRow(row: PMNode, dom: Node | null): boolean {
  const previewRule = dom instanceof Element ? dom.getAttribute(ROW_RESIZE_PREVIEW_ATTRIBUTE) : null

  if (previewRule) {
    return previewRule === 'exact'
  }

  const height = normalizeRowHeight(row.attrs.rowHeight)

  if (height) {
    return height.rule === 'exact'
  }

  return dom instanceof Element && hasStyleExactHeight(dom)
}

/**
 * Measures the cells of a table's exact rows, nested tables included, and returns the
 * offsets from the table's position of those whose content is clipped. Calls `observe` with
 * each element whose size can change what is clipped.
 */
function measureTable(
  view: EditorView,
  table: PMNode,
  tablePos: number,
  wasClipped: (pos: number) => boolean,
  observe: (element: Element) => void,
): number[] {
  const clipped: number[] = []

  table.descendants((node, offset) => {
    if (node.isTextblock) {
      return false
    }

    const rowPos = tablePos + 1 + offset

    // A row that is not exact can still hold a nested table with exact rows.
    if (node.type.spec.tableRole !== 'row' || !isExactRow(node, view.nodeDOM(rowPos))) {
      return true
    }

    node.forEach((cell, cellOffset) => {
      const cellPos = rowPos + 1 + cellOffset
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
        clipped.push(cellPos - tablePos)
      }
    })

    return true
  })

  return clipped
}

// The element of the outermost table around an element of the editor, which is measured as
// a whole.
function findOutermostTableDOM(view: EditorView, element: Element): Node | null {
  if (!view.dom.contains(element)) {
    return null
  }

  const $pos = view.state.doc.resolve(view.posAtDOM(element, 0))

  for (let depth = 1; depth <= $pos.depth; depth += 1) {
    if ($pos.node(depth).type.spec.tableRole === 'table') {
      return view.nodeDOM($pos.before(depth))
    }
  }

  return null
}

// The size an element is reported with, in whole pixels.
function sizeOf(element: Element): string {
  return element instanceof HTMLElement ? `${element.offsetWidth}x${element.offsetHeight}` : ''
}

/**
 * Marks each cell whose content is cut off by `clipToRowHeight` with `data-tt-clipped`, so
 * a stylesheet can show that there is more, for example with a fade. Cells in rows with an
 * exact height of their own or from a table style are marked. A cell that spans rows is
 * never clipped.
 *
 * After a change of the document, only the tables the change is in are measured again. A
 * table without exact rows reads only the computed style of its rows, to find rows a table
 * style makes exact, and no cell. A table is also measured again when the content of its
 * clipped cells changes size, for example when a column gets narrower or a font loads, and
 * when the pointer, the focus or the cursor leaves a cell that a stylesheet showed whole.
 * While a row is dragged to a new height, its table is measured with the previewed height.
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
      // The clipped cells of each table measured so far, as offsets from the table, by the
      // table's element. A change inside a table gives it a new node, and a table drawn anew,
      // for example after an undo or in a blockquote, a new element. Either is measured again.
      const measured = new WeakMap<Node, { table: PMNode; offsets: number[] }>()
      // Elements that changed size since the last measurement.
      const resized = new Set<Element>()
      // Tables with a cell a stylesheet showed whole when they were measured, so the mark of
      // that cell is its last one. Ending the hover or the edit may not change any size.
      const shownWhole = new Set<Node>()
      // An observer reports each element once when it starts to watch it. The measurement
      // that started to watch it saw that size, so a first report of the same size is skipped.
      const sizesWhenObserved = new Map<Element, string>()
      const observer =
        typeof ResizeObserver === 'undefined'
          ? null
          : new ResizeObserver(entries => {
              entries.forEach(({ target }) => {
                const size = sizesWhenObserved.get(target)

                sizesWhenObserved.delete(target)

                if (size !== sizeOf(target)) {
                  resized.add(target)
                }
              })

              if (resized.size) {
                schedule()
              }
            })
      // Watching the same elements anew after every measurement would measure again in every
      // frame, for the first report of each.
      const observed = new Set<Element>()

      const unobserve = (element: Element) => {
        observer?.unobserve(element)
        observed.delete(element)
        sizesWhenObserved.delete(element)
      }

      // Watches the elements of a table that was measured again, and stops watching the ones
      // it no longer has.
      const watch = (tableDOM: Node | null, seen: Set<Element>) => {
        observed.forEach(element => {
          if (tableDOM?.contains(element) && !seen.has(element)) {
            unobserve(element)
          }
        })
        seen.forEach(element => {
          if (!observed.has(element)) {
            observer?.observe(element)
            observed.add(element)
            sizesWhenObserved.set(element, sizeOf(element))
          }
        })
      }

      const measure = () => {
        frame = null

        resized.forEach(element => {
          const tableDOM = findOutermostTableDOM(view, element)

          if (tableDOM) {
            measured.delete(tableDOM)
          }
        })
        resized.clear()

        const current = markClippedCellsPluginKey.getState(view.state) ?? DecorationSet.empty
        const before = new Set(current.find().map(decoration => decoration.from))
        const clipped: number[] = []

        view.state.doc.descendants((node, pos) => {
          if (node.isTextblock) {
            return false
          }

          if (node.type.spec.tableRole !== 'table') {
            return true
          }

          // Keyed by element, the copies of a node that is in the document twice, for example
          // after a table was duplicated, are measured on their own.
          const tableDOM = view.nodeDOM(pos)
          const cached = tableDOM ? measured.get(tableDOM) : undefined
          let offsets = cached?.table === node ? cached.offsets : undefined

          if (!offsets) {
            const seen = new Set<Element>()

            if (tableDOM) {
              shownWhole.delete(tableDOM)
            }

            offsets = measureTable(
              view,
              node,
              pos,
              cellPos => {
                if (tableDOM) {
                  shownWhole.add(tableDOM)
                }

                return before.has(cellPos)
              },
              element => seen.add(element),
            )
            watch(tableDOM, seen)

            if (tableDOM) {
              measured.set(tableDOM, { table: node, offsets })
            }
          }

          offsets.forEach(offset => clipped.push(pos + offset))

          return false
        })

        // Tables that are gone and their elements.
        observed.forEach(element => !view.dom.contains(element) && unobserve(element))
        shownWhole.forEach(tableDOM => !view.dom.contains(tableDOM) && shownWhole.delete(tableDOM))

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

      // A stylesheet shows a cell whole on hover, on focus or on the cell with the cursor.
      // When that ends, the tables with such a cell are measured again.
      const measureShownWhole = () => {
        if (!shownWhole.size) {
          return
        }

        shownWhole.forEach(tableDOM => measured.delete(tableDOM))
        shownWhole.clear()
        schedule()
      }

      const measureRowTable = (rowPos: number) => {
        const rowDOM = rowPos > -1 ? view.nodeDOM(rowPos) : null
        const tableDOM = rowDOM instanceof Element ? findOutermostTableDOM(view, rowDOM) : null

        if (tableDOM) {
          measured.delete(tableDOM)
          schedule()
        }
      }

      view.dom.addEventListener('mouseout', measureShownWhole)
      view.dom.addEventListener('focusout', measureShownWhole)

      schedule()

      return {
        update(_, previousState) {
          // A change in one table can move the cursor out of another, so both are checked.
          if (!view.state.selection.eq(previousState.selection)) {
            measureShownWhole()
          }

          if (view.state.doc !== previousState.doc) {
            schedule()
          }

          // The row resize preview changes the row's height without a change of the document.
          const resizing = rowResizingPluginKey.getState(view.state)
          const previous = rowResizingPluginKey.getState(previousState)

          if (resizing && resizing.dragging !== previous?.dragging) {
            measureRowTable(resizing.activeRow)

            // A cancelled drag, such as by `setEditable(false)`, clears the active row first.
            if (previous && previous.activeRow !== resizing.activeRow) {
              measureRowTable(previous.activeRow)
            }
          }
        },
        destroy() {
          if (frame !== null) {
            cancelAnimationFrame(frame)
          }

          view.dom.removeEventListener('mouseout', measureShownWhole)
          view.dom.removeEventListener('focusout', measureShownWhole)
          observer?.disconnect()
        },
      }
    },
  })
}
