import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { EditorView, NodeView, ViewMutationRecord } from '@tiptap/pm/view'

import { applyColumnStyles } from './utilities/applyColumnStyles.js'
import type { ColumnMinWidths } from './utilities/columnMinWidths.js'
import { toColumnMinWidths } from './utilities/columnMinWidths.js'
import { getColumnStyles } from './utilities/getColumnStyles.js'
import { getColumnWidths } from './utilities/getColumnWidths.js'
import { getRelativeWidth } from './utilities/getRelativeWidth.js'
import { hasUserWidth } from './utilities/hasUserWidth.js'

/**
 * Brings the `<colgroup>` and the width of a table's DOM in line with the table node.
 *
 * @param node - The table node.
 * @param colgroup - The table's `<colgroup>`.
 * @param table - The `<table>` element.
 * @param cellMinWidth - The minimum width of a cell, or both minimum widths.
 * @param overrideCol - (Optional) The index of a column whose width is replaced.
 * @param overrideValue - (Optional) The width to use for that column.
 */
export function updateColumns(
  node: ProseMirrorNode,
  colgroup: HTMLTableColElement, // <colgroup> has the same prototype as <col>
  table: HTMLTableElement,
  cellMinWidth: number | ColumnMinWidths,
  overrideCol?: number,
  overrideValue?: number,
) {
  const widths = getColumnWidths(node, overrideCol, overrideValue)
  const relativeWidth = getRelativeWidth(node)
  const styles = getColumnStyles(widths, toColumnMinWidths(cellMinWidth), relativeWidth)

  // A relative table is shown at its relative width even when its style sets one.
  applyColumnStyles(colgroup, table, styles, relativeWidth === null && hasUserWidth(node))
}

/**
 * Options of a `TableView` beyond its first four arguments.
 */
export interface TableViewOptions {
  /**
   * The minimum width of a column without a stored width, in pixels. Not used in a table
   * with a relative width.
   * @default cellMinWidth
   */
  defaultCellMinWidth?: number
}

export class TableView implements NodeView {
  node: ProseMirrorNode

  cellMinWidth: number

  defaultCellMinWidth: number

  dom: HTMLDivElement

  table: HTMLTableElement

  colgroup: HTMLTableColElement

  contentDOM: HTMLTableSectionElement

  constructor(
    node: ProseMirrorNode,
    cellMinWidth: number,
    _view?: EditorView,
    HTMLAttributes: Record<string, any> = {},
    options: TableViewOptions = {},
  ) {
    this.node = node
    this.cellMinWidth = cellMinWidth
    this.defaultCellMinWidth = options.defaultCellMinWidth ?? cellMinWidth
    this.dom = document.createElement('div')
    this.dom.className = 'tableWrapper'
    this.table = this.dom.appendChild(document.createElement('table'))

    // Apply extension-configured HTMLAttributes to the table element
    // (e.g. class, data-* set via Table.configure({ HTMLAttributes }))
    for (const [key, value] of Object.entries(HTMLAttributes)) {
      if (value !== undefined && value !== null) {
        if (key === 'style') {
          this.table.style.cssText = String(value)
        } else {
          this.table.setAttribute(key, String(value))
        }
      }
    }

    // Apply user styles from the ProseMirror document node.
    // This may come from HTML parsing (e.g. <table style="...">) and should
    // override any style set via extension-configured HTMLAttributes above.
    if (node.attrs.style) {
      this.table.style.cssText = node.attrs.style
    }

    this.colgroup = this.table.appendChild(document.createElement('colgroup'))
    updateColumns(node, this.colgroup, this.table, this.minWidths())
    this.contentDOM = this.table.appendChild(document.createElement('tbody'))
  }

  update(node: ProseMirrorNode) {
    // Recreate the view to apply changed table attributes.
    if (!node.sameMarkup(this.node)) {
      return false
    }

    this.node = node
    updateColumns(node, this.colgroup, this.table, this.minWidths())

    return true
  }

  private minWidths(): ColumnMinWidths {
    return { cellMinWidth: this.cellMinWidth, defaultCellMinWidth: this.defaultCellMinWidth }
  }

  ignoreMutation(mutation: ViewMutationRecord) {
    const target = mutation.target as Node
    const isInsideWrapper = this.dom.contains(target)
    const isInsideContent = this.contentDOM.contains(target)

    if (isInsideWrapper && !isInsideContent) {
      if (
        mutation.type === 'attributes' ||
        mutation.type === 'childList' ||
        mutation.type === 'characterData'
      ) {
        return true
      }
    }

    return false
  }
}
