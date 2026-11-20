import '../types.js'

import { mergeAttributes, Node } from '@tiptap/core'

import { clipsToRowHeight } from './clipsToRowHeight.js'
import { copyRowHeightsForWord } from './copyRowHeightsForWord.js'
import { markClippedCells } from './markClippedCells.js'
import { createRowHeightAttribute, normalizeRowHeight } from './rowHeight.js'
import { ROW_EXACT_HEIGHT_PROPERTY } from './rowHeightProperties.js'

export interface TableRowOptions {
  /**
   * The HTML attributes for a table row node.
   * @default {}
   * @example { class: 'foo' }
   */
  HTMLAttributes: Record<string, any>
}

/**
 * This extension allows you to create table rows.
 * @see https://www.tiptap.dev/api/nodes/table-row
 */
export const TableRow = Node.create<TableRowOptions>({
  name: 'tableRow',

  addOptions() {
    return {
      HTMLAttributes: {},
    }
  },

  content: '(tableCell | tableHeader)*',

  addAttributes() {
    return {
      /**
       * The row's height as a `RowHeight`, or `null` when the row sets none.
       */
      height: createRowHeightAttribute(),
    }
  },

  tableRole: 'row',

  // The row asks the cell types whether they clip while it renders. Only the schema is there
  // to ask in `generateHTML()`, so the option goes into the cell's node spec.
  extendNodeSchema(extension) {
    return extension.options?.clipToRowHeight === true ? { clipToRowHeight: true } : {}
  },

  parseHTML() {
    return [{ tag: 'tr' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    // An exact row's height is a custom property, so it inherits into a table nested in the
    // row's cells. A row without a height of its own resets it, or the nested table's cells
    // would be clipped to the outer row. The reset falls through to a table style's height.
    const reset =
      !normalizeRowHeight(node.attrs.height) && clipsToRowHeight(node.type.schema)
        ? { style: `${ROW_EXACT_HEIGHT_PROPERTY}: initial` }
        : {}

    return ['tr', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, reset), 0]
  },

  addProseMirrorPlugins() {
    const { schema, extensionManager } = this.editor
    // The option is on the cell types, but the row's height decides what is clipped.
    const clipsCells = extensionManager.extensions.some(extension => {
      const role = schema.nodes[extension.name]?.spec.tableRole

      return (role === 'cell' || role === 'header_cell') && extension.options.clipToRowHeight
    })

    return clipsCells
      ? [copyRowHeightsForWord(schema), markClippedCells()]
      : [copyRowHeightsForWord(schema)]
  },
})
