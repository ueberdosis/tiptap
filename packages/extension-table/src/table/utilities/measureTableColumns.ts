import type { EditorView } from '@tiptap/core/pm/view'

import type { TableColumnMeasurement } from './columnWidthsToFit.js'
import { findTableElement } from './findTableElement.js'
import { getContentWidth } from './getContentWidth.js'
import { measureColumnContentWidths } from './measureColumnContentWidths.js'

/**
 * Measures the content widths of the columns of the table node at a position.
 *
 * @param view - The editor view.
 * @param tablePos - The position of the table node, in the document the view shows before
 *   the command's steps.
 * @param options.measure - `false` under `can()`, where only the container's width is
 *   needed. The column widths may then be left empty.
 * @returns The measurement, or `null` when the table cannot be measured now, for example
 *   while it is not rendered.
 */
export type MeasureTableColumns = (
  view: EditorView,
  tablePos: number,
  options: { measure: boolean },
) => TableColumnMeasurement | null

/**
 * Measures the one `<table>` element the editor view draws for a table node.
 */
export const measureTableColumns: MeasureTableColumns = (view, tablePos, { measure }) => {
  const element = findTableElement(view, tablePos)
  const containerWidth = element?.parentElement ? getContentWidth(element.parentElement) : 0

  if (!element || !containerWidth) {
    return null
  }

  if (!measure) {
    return { containerWidth, min: [], max: [] }
  }

  // The copy that is measured sits next to the table, inside the editor, so its changes are
  // taken from the DOM observer before the editor reads them as an edit. Pausing the observer
  // instead would restart it where the editor had stopped it, for example during an update.
  const { domObserver } = view as unknown as DOMObserverView
  const unread = domObserver.observer?.takeRecords() ?? []

  try {
    return { containerWidth, ...measureColumnContentWidths(element) }
  } finally {
    domObserver.observer?.takeRecords()

    // Changes from before the measurement go back to the editor, as its own stop() hands them on.
    if (unread.length) {
      domObserver.queue.push(...unread)
      domObserver.flushSoon()
    }
  }
}

// The editor view's DOM observer is not part of its public types.
type DOMObserverView = {
  domObserver: {
    observer: MutationObserver | null
    queue: MutationRecord[]
    flushSoon: () => void
  }
}
