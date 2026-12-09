import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { mergeAttributes } from '@tiptap/core'
import type { EditorView, NodeView, ViewMutationRecord } from '@tiptap/pm/view'

import { applyColumnStyles } from './utilities/applyColumnStyles.js'
import type { ColumnMinWidths } from './utilities/columnMinWidths.js'
import { toColumnMinWidths } from './utilities/columnMinWidths.js'
import { getColumnStyles } from './utilities/getColumnStyles.js'
import { getColumnWidths } from './utilities/getColumnWidths.js'
import { getRelativeWidth } from './utilities/getRelativeWidth.js'
import { hasUserWidth } from './utilities/hasUserWidth.js'
import { tableCustomProperties } from './utilities/tableCustomProperties.js'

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

  /**
   * Renders the HTML attributes of the table element for a node. With it, a change of the
   * table's attributes updates the view in place. Without it, the view is created again,
   * and whatever a subclass added to it is lost.
   */
  renderHTMLAttributes?: (node: ProseMirrorNode) => Record<string, any>
}

export class TableView implements NodeView {
  node: ProseMirrorNode

  cellMinWidth: number

  defaultCellMinWidth: number

  dom: HTMLDivElement

  table: HTMLTableElement

  colgroup: HTMLTableColElement

  contentDOM: HTMLTableSectionElement

  protected renderHTMLAttributes: TableViewOptions['renderHTMLAttributes']

  // What the view set on the table element, so an update replaces only that and keeps
  // whatever a subclass added. A name both set is removed when the view drops it.
  private appliedToTable = {
    attributes: [] as string[],
    classes: [] as string[],
    styles: [] as string[],
  }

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
    this.renderHTMLAttributes = options.renderHTMLAttributes
    this.dom = document.createElement('div')
    this.dom.className = 'tableWrapper'
    this.table = this.dom.appendChild(document.createElement('table'))
    this.applyAttributes(node, HTMLAttributes)
    this.colgroup = this.table.appendChild(document.createElement('colgroup'))
    updateColumns(node, this.colgroup, this.table, this.minWidths())
    this.contentDOM = this.table.appendChild(document.createElement('tbody'))
  }

  update(node: ProseMirrorNode) {
    if (node.type !== this.node.type) {
      return false
    }

    if (!node.sameMarkup(this.node)) {
      // Without a way to render the attributes, recreate the view to apply them.
      if (!this.renderHTMLAttributes) {
        return false
      }

      this.applyAttributes(node, this.renderHTMLAttributes(node))
    }

    this.node = node
    updateColumns(node, this.colgroup, this.table, this.minWidths())

    return true
  }

  /**
   * Sets the HTML attributes, classes and styles of a node on the table element, and
   * removes the ones it set before that are no longer there.
   */
  protected applyAttributes(node: ProseMirrorNode, HTMLAttributes: Record<string, any>) {
    const isSet = (name: string) =>
      HTMLAttributes[name] !== undefined && HTMLAttributes[name] !== null
    const attributes = Object.keys(HTMLAttributes).filter(
      name => name !== 'class' && name !== 'style' && isSet(name),
    )
    const classes = isSet('class') ? String(HTMLAttributes.class).split(/\s+/).filter(Boolean) : []

    // Extension-configured HTMLAttributes, such as a class or data-* from
    // Table.configure({ HTMLAttributes }).
    this.appliedToTable.attributes
      .filter(name => !attributes.includes(name))
      .forEach(name => this.table.removeAttribute(name))
    attributes.forEach(name => this.table.setAttribute(name, String(HTMLAttributes[name])))

    this.table.classList.remove(
      ...this.appliedToTable.classes.filter(name => !classes.includes(name)),
    )
    this.table.classList.add(...classes)

    // Merged in the order of `renderHTML`, so the editor shows what `getHTML()` writes: the
    // configured style, the node's own style, then the cell padding and borders. A later
    // declaration replaces an earlier one, also one marked `!important`. updateColumns adds
    // the widths.
    const { style } = mergeAttributes(
      { style: HTMLAttributes.style ? String(HTMLAttributes.style) : '' },
      { style: node.attrs.style ? String(node.attrs.style) : '' },
      { style: tableCustomProperties(node) },
    )
    const declarations = document.createElement('div').style

    declarations.cssText = style ? String(style) : ''

    const styles = Array.from(declarations)

    this.appliedToTable.styles
      .filter(name => !styles.includes(name))
      .forEach(name => this.table.style.removeProperty(name))
    styles.forEach(name =>
      this.table.style.setProperty(
        name,
        declarations.getPropertyValue(name),
        declarations.getPropertyPriority(name),
      ),
    )

    this.appliedToTable = { attributes, classes, styles }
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
