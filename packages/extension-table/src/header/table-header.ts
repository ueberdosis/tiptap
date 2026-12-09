import '../types.js'

import { mergeAttributes, Node } from '@tiptap/core'

import { createBackgroundColorAttribute } from '../utils/backgroundColor.js'
import { findCellContent, renderCellContent } from '../utils/cellContent.js'
import { createAlignAttribute } from '../utils/parseAlign.js'
import { createVerticalAlignAttribute } from '../utils/verticalAlign.js'
import { parseColwidth } from '../utils/parseColwidth.js'
import { fillEmptyCellContent, isEmptyCellElement } from '../utils/fillEmptyCellContent.js'
import { omitDefaultSpanAttribute } from '../utils/omitDefaultSpanAttribute.js'

export interface TableHeaderOptions {
  /**
   * The HTML attributes for a table header node.
   * @default {}
   * @example { class: 'foo' }
   */
  HTMLAttributes: Record<string, any>

  /**
   * Wraps the content of each header, so it is clipped in a row with an exact height.
   * Without this option, an exact row grows with its content like one with a minimum
   * height. Set `--tt-table-cell-padding-block` to the top and bottom padding of the cell
   * together, and `--tt-table-cell-border-block-width` to the part of its top and bottom borders
   * in the row height, so the content is clipped inside them. The content sits one element
   * deeper, so a selector such as `td > p` no longer matches it.
   * A cell whose content is cut off gets a `data-tt-clipped` attribute in the editor, so a
   * stylesheet can show that there is more.
   * @default false
   * @example true
   */
  clipToRowHeight?: boolean
}

/**
 * This extension allows you to create table headers.
 * @see https://www.tiptap.dev/api/nodes/table-header
 */
export const TableHeader = Node.create<TableHeaderOptions>({
  name: 'tableHeader',

  addOptions() {
    return {
      HTMLAttributes: {},
      clipToRowHeight: false,
    }
  },

  content: 'block+',

  addAttributes() {
    return {
      colspan: {
        default: 1,
      },
      rowspan: {
        default: 1,
      },
      colwidth: {
        default: null,
        parseHTML: parseColwidth,
      },
      align: createAlignAttribute(),
      backgroundColor: createBackgroundColorAttribute(),
      /**
       * Where the content sits in the height of the row: `top`, `middle` or `bottom`, as
       * Word's `w:vAlign`. `null` leaves it to the stylesheet. Rendered as an inline
       * `vertical-align`.
       */
      verticalAlign: createVerticalAlignAttribute(),
    }
  },

  tableRole: 'header_cell',

  isolating: true,

  parseHTML() {
    return [
      {
        // Backfill empty cells; non-empty cells fall through to the rule below.
        tag: 'th',
        getAttrs: node => (isEmptyCellElement(node) ? {} : false),
        getContent: (_node, schema) => fillEmptyCellContent(schema.nodes[this.name]),
      },
      { tag: 'th', contentElement: findCellContent },
    ]
  },

  renderHTML({ node, HTMLAttributes }) {
    const attributes = mergeAttributes(this.options.HTMLAttributes, HTMLAttributes)

    omitDefaultSpanAttribute(attributes, HTMLAttributes, 'colspan')
    omitDefaultSpanAttribute(attributes, HTMLAttributes, 'rowspan')

    return [
      'th',
      attributes,
      renderCellContent(this.options.clipToRowHeight === true, node.attrs.rowspan),
    ]
  },
})
