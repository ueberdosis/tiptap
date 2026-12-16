import '../types.js'

import {
  type JSONContent,
  type MarkdownToken,
  callOrReturn,
  findParentNodeClosestToPos,
  getExtensionField,
  getRenderedAttributes,
  mergeAttributes,
  Node,
} from '@tiptap/core'
import type { DOMOutputSpec, Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Selection, TextSelection } from '@tiptap/pm/state'
import {
  addColumnAfter,
  addColumnBefore,
  addRowAfter,
  addRowBefore,
  CellSelection,
  columnResizing,
  deleteColumn,
  deleteRow,
  deleteTable,
  findTable,
  fixTables,
  goToNextCell,
  mergeCells,
  splitCell,
  tableEditing,
  toggleHeader,
  toggleHeaderCell,
} from '@tiptap/pm/tables'
import type { EditorView, NodeView } from '@tiptap/pm/view'

import { type TableCellAlign, normalizeTableCellAlign } from '../utils/parseAlign.js'
import type { CellPaddingChange } from '../cell/cellPadding.js'
import {
  createCellPaddingAttribute,
  mergeCellPadding,
  normalizeCellPadding,
} from '../cell/cellPadding.js'
import type { CellBordersChange, TableBordersChange } from '../cell/cellBorderProperties.js'
import { CELL_BORDER_PROPERTIES, TABLE_BORDER_PROPERTIES } from '../cell/cellBorderProperties.js'
import { createBordersAttribute, mergeBorders, normalizeBorders } from '../utils/borders.js'
import type { TableViewOptions } from './TableView.js'
import { TableView } from './TableView.js'
import { normalizeRowHeight } from '../row/rowHeight.js'
import { ROW_RESIZE_BELOW_CONTENT_ATTRIBUTE, rowResizing } from '../row/rowResizing.js'
import { cellEdges } from './utilities/cellEdges.js'
import { createColGroup } from './utilities/createColGroup.js'
import { createLineSelection } from './utilities/createLineSelection.js'
import { createTable } from './utilities/createTable.js'
import { deleteTableWhenAllCellsSelected } from './utilities/deleteTableWhenAllCellsSelected.js'
import { duplicateLine } from './utilities/duplicateLine.js'
import { getSelectedCells } from './utilities/getSelectedCells.js'
import { isCellSelection } from './utilities/isCellSelection.js'
import { isCollaborative } from './utilities/isCollaborative.js'
import { distributeColumns } from './utilities/distributeColumns.js'
import { fitTableToContainer } from './utilities/fitTableToContainer.js'
import { fitTableToContents } from './utilities/fitTableToContents.js'
import { getRelativeWidth } from './utilities/getRelativeWidth.js'
import { keepCursorInTable } from './utilities/keepCursorInTable.js'
import { markCursorCell } from './utilities/markCursorCell.js'
import { moveLine } from './utilities/moveLine.js'
import renderTableToMarkdown, { preprocessTablePipes } from './utilities/markdown.js'
import { positionInTable } from './utilities/positionInTable.js'
import { setTableAttribute } from './utilities/setTableAttribute.js'
import { tableCustomProperties } from './utilities/tableCustomProperties.js'
import { tableViewStyle } from './utilities/tableViewStyle.js'
import { updateSelectedCells } from './utilities/updateSelectedCells.js'
import { preserveCellSelectionOnContextMenu } from './utilities/preserveCellSelectionOnContextMenu.js'
import { runOnCurrentState } from './utilities/runOnCurrentState.js'
import { selectAllInCell } from './utilities/selectAllInCell.js'
import { setAttributesOnCells } from './utilities/setAttributesOnCells.js'
import { sortRowsByColumn } from './utilities/sortRowsByColumn.js'
import type { MeasureTableColumns } from './utilities/measureTableColumns.js'
import { measureTableColumns } from './utilities/measureTableColumns.js'
import { parseTableWidth } from './utilities/parseTableWidth.js'
import { relativeColumnResizing } from './utilities/relativeColumnResizing.js'

type MarkdownTableToken = {
  align?: Array<TableCellAlign | null>
  header?: { tokens: MarkdownToken[]; align?: TableCellAlign | null }[]
  rows?: { tokens: MarkdownToken[]; align?: TableCellAlign | null }[][]
} & MarkdownToken

/**
 * The options of `moveRow()` and `moveColumn()`.
 */
export interface TableMoveOptions {
  /** The index of the row or column to move, counted from 0. */
  from: number

  /**
   * The index of the row or column to move it to. When that row or column belongs to a merged
   * cell, the moved ones land before all of that cell's rows or columns when they move up or
   * left, and after them when they move down or right.
   */
  to: number

  /**
   * Whether to select the row or column where it lands. With `false`, a cursor stays in its
   * cell, a cell selection keeps its first and last cell, wherever they land, and a node
   * selection stays on its node.
   * @default true
   */
  select?: boolean

  /**
   * The position of the table, or any position inside it, in the document as it is at this
   * step of a chain. Defaults to the selection.
   */
  pos?: number
}

export interface TableOptions {
  /**
   * HTML attributes for the table element.
   * @default {}
   * @example { class: 'foo' }
   */
  HTMLAttributes: Record<string, any>

  /**
   * Enables the resizing of tables.
   * @default false
   * @example true
   */
  resizable: boolean

  /**
   * Enables the resizing of rows by dragging the bottom edge of their cells. A dragged row
   * gets at least the new height, or exactly it when its height was exact, as in Word.
   * A double click on the edge removes the height, so the stylesheet decides it again.
   * Needs the `rowHeight` attribute of `TableRow`.
   * @default false
   * @example true
   */
  rowResizable?: boolean

  /**
   * Controls whether `renderHTML`, and with it `getHTML()`, wraps the table in a div with class
   * "tableWrapper". In the editor, `TableView` renders that wrapper whenever `View` is set,
   * which it is by default, whether or not the table is resizable.
   * @default false
   * @example true
   */
  renderWrapper: boolean

  /**
   * The width of the resize handle.
   * @default 5
   * @example 10
   */
  handleWidth: number

  /**
   * The narrowest a column can be resized to, in pixels. A stored column width below it
   * renders at it.
   * @default 25
   * @example 50
   */
  cellMinWidth: number

  /**
   * The minimum width of a column without a stored width, in pixels, such as each column
   * of a new table. Set it wider than `cellMinWidth` to give new tables room while still
   * letting columns be resized narrower. `null` uses `cellMinWidth`. A table with a
   * `relativeWidth` ignores it: there a column without a width gets the average of the others.
   * @default null
   * @example 120
   */
  defaultCellMinWidth?: number | null

  /**
   * The node view to render the table.
   * @default TableView
   */
  View:
    | (new (
        node: ProseMirrorNode,
        cellMinWidth: number,
        view: EditorView,
        HTMLAttributes?: Record<string, any>,
        options?: TableViewOptions,
      ) => NodeView)
    | null

  /**
   * Enables the resizing of the last column.
   * @default true
   * @example false
   */
  lastColumnResizable: boolean

  /**
   * Allow table node selection.
   * @default false
   * @example true
   */
  allowTableNodeSelection: boolean

  /**
   * Marks the cell that holds the cursor with a `data-tt-cursor-cell` attribute in the
   * editor, so CSS can style it. Only the innermost cell is marked, and none during a
   * cell selection. The attribute is not part of the document or its HTML. It stays while
   * the editor is not focused, so a toolbar can show the cell it acts on.
   * @default false
   * @example true
   */
  markCursorCell?: boolean
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    table: {
      /**
       * Insert a table
       * @param options The table attributes
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.insertTable({ rows: 3, cols: 3, withHeaderRow: true })
       * @example editor.commands.insertTable({ rows: 3, cols: 3, width: 100 })
       */
      insertTable: (options?: {
        rows?: number
        cols?: number
        withHeaderRow?: boolean
        /**
         * The table's width in percent of its container. Leave it out for a table
         * as wide as its columns.
         */
        width?: number
      }) => ReturnType

      /**
       * Add a column before the current column
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.addColumnBefore()
       */
      addColumnBefore: () => ReturnType

      /**
       * Add a column after the current column
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.addColumnAfter()
       */
      addColumnAfter: () => ReturnType

      /**
       * Delete the current column
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.deleteColumn()
       */
      deleteColumn: () => ReturnType

      /**
       * Add a row before the current row
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.addRowBefore()
       */
      addRowBefore: () => ReturnType

      /**
       * Add a row after the current row
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.addRowAfter()
       */
      addRowAfter: () => ReturnType

      /**
       * Delete the current row
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.deleteRow()
       */
      deleteRow: () => ReturnType

      /**
       * Delete the current table
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.deleteTable()
       */
      deleteTable: () => ReturnType

      /**
       * Merge the currently selected cells
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.mergeCells()
       */
      mergeCells: () => ReturnType

      /**
       * Split the currently selected cell
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.splitCell()
       */
      splitCell: () => ReturnType

      /**
       * Toggle the header column
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.toggleHeaderColumn()
       */
      toggleHeaderColumn: () => ReturnType

      /**
       * Toggle the header row
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.toggleHeaderRow()
       */
      toggleHeaderRow: () => ReturnType

      /**
       * Let the rows of the selected table, or the table around the selection, be dragged
       * smaller than their content.
       * A row dragged below its content then gets an exact height, which clips the content
       * when the cells have `clipToRowHeight` on. Off, the default, a dragged row gets at
       * least the dragged height, so it grows to its content, as in Word. A row that is
       * already exact stays exact when dragged, and can still be dragged below its content.
       *
       * Turning it off turns every exact row of the table into an at least row with the same
       * value, whether it was dragged, loaded or set with a command, so a row that clips grows
       * back to its content. Stored in the table's `rowResizeBelowContent` attribute. The
       * command also works without `rowResizable`.
       * @param enabled Whether rows may be dragged below their content
       * @returns True if the setting changed, otherwise false
       * @example editor.commands.setRowResizeBelowContent(true)
       */
      setRowResizeBelowContent: (enabled: boolean) => ReturnType

      /**
       * Toggle the header cell
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.toggleHeaderCell()
       */
      toggleHeaderCell: () => ReturnType

      /**
       * Merge or split the currently selected cells
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.mergeOrSplit()
       */
      mergeOrSplit: () => ReturnType

      /**
       * Set a cell attribute on the selected cells. `null` is stored as it is, so an attribute
       * whose default is not `null` can hold `null`. Only `colspan` and `rowspan` go back to 1
       * for `null`, since they are counts. `undefined` resets the attribute to its default. A
       * required attribute has no default, so a reset keeps its value. A new value is still set.
       * @param name The attribute name
       * @param value The attribute value
       * @returns True if a selected cell changed. False outside a table, if no selected cell
       * defines the attribute, or if every selected cell already has the value.
       * @example editor.commands.setCellAttribute('align', 'right')
       */
      setCellAttribute: (name: string, value: any) => ReturnType

      /**
       * Set several attributes on the selected cells at once, in one undo step. `null` or
       * `undefined` resets an attribute to its default, so `colspan` and `rowspan` go back to 1.
       * A required attribute has no default, so a reset keeps its value. A new value is still set.
       * Names the cell does not define are skipped.
       * @param attributes The attributes and their values
       * @returns True if a selected cell changed, otherwise false
       * @example editor.commands.setCellAttributes({ align: 'right', colwidth: null })
       */
      setCellAttributes: (attributes: Record<string, any>) => ReturnType

      /**
       * Empty the selected cells and keep the cells with their attributes. With a cell
       * selection of a row or column, it clears the whole row or column. The cursor stays in a
       * cleared cell, or the cell is selected when its empty content has no place for a cursor.
       * @returns True if a selected cell held more than the empty content a new cell gets,
       * which is an empty paragraph with the default schema, otherwise false
       * @example editor.commands.clearCells()
       */
      clearCells: () => ReturnType

      /**
       * Change the padding of the cells of the selected table, or the table around the
       * selection, side by side in pixels, as `setCellPadding` does for cells: a number sets that side, `null` removes
       * it so the cells fall back to the stylesheet, and sides left out stay as they are.
       * Invalid sides are ignored. `null` instead of an object removes the table's padding.
       * A cell's own padding stays, as in Word. Give cells their own with `setCellPadding`.
       * Padding properties in a `style` attribute that another Extension adds to the table
       * are not removed, and show again once a side is removed here.
       * @param padding The sides to change, or `null`
       * @returns True if the padding changed, otherwise false
       * @example editor.commands.setTableCellPadding({ top: 4, bottom: 4 })
       */
      setTableCellPadding: (padding: CellPaddingChange | null) => ReturnType

      /**
       * Change the own padding of the selected cells, or of the cell with the cursor, side by
       * side: a number sets that side in each cell, `null` removes it so the cell takes the
       * table's again, and sides left out stay as each cell has them. Invalid sides are
       * ignored. `null` instead of an object removes the cells' own padding entirely.
       * @param padding The sides to change, or `null`
       * @returns True if a cell's padding changed, otherwise false
       * @example editor.commands.setCellPadding({ left: 12 })
       */
      setCellPadding: (padding: CellPaddingChange | null) => ReturnType

      /**
       * Set the borders of the selected table, or the table around the selection, as CSS
       * border shorthands, as
       * Word's `w:tblBorders`: `top`, `bottom`, `start` and `end` for its outer sides,
       * `insideH` and `insideV` for the sides between cells. It changes side by side, as
       * `setCellBorders` does for cells: a shorthand sets that side, `null` removes it so the
       * cells fall back to the stylesheet, and sides left out stay as they are. Invalid
       * shorthands are ignored. `null` instead of an object removes the table's borders. A
       * cell's own borders stay, as in Word. Give cells their own with `setCellBorders`.
       * @param borders The sides to change, or `null`
       * @returns True if the borders changed, otherwise false
       * @example editor.commands.setTableBorders({ top: '2px solid #000', insideH: '1px dotted #999' })
       */
      setTableBorders: (borders: TableBordersChange | null) => ReturnType

      /**
       * Change the own borders of the selected cells, or of the cell with the cursor, side by
       * side: a border shorthand sets that side in each cell, `null` removes it so the cell
       * takes the table's again, and sides left out stay as each cell has them. Invalid
       * shorthands are ignored. `null` instead of an object removes the cells' own borders
       * entirely.
       * @param borders The sides to change, or `null`
       * @returns True if a cell's borders changed, otherwise false
       * @example editor.commands.setCellBorders({ bottom: '2px solid #000' })
       */
      setCellBorders: (borders: CellBordersChange | null) => ReturnType

      /**
       * Make the table around the selection as wide as its container, at a relative width of
       * 100%. The columns keep their proportions.
       * @returns True if the table's widths changed, otherwise false
       * @example editor.commands.fitTableToContainer()
       */
      fitTableToContainer: () => ReturnType

      /**
       * Give every column of the table around the selection the same width. The table keeps
       * its width. Does nothing in a table without any stored column width.
       * @returns True if the column widths changed, otherwise false
       * @example editor.commands.distributeColumns()
       */
      distributeColumns: () => ReturnType

      /**
       * Make each column of the table around the selection as wide as its content, measured
       * in the browser and stored as its width. A table wider than its container gets a
       * relative width of 100%, so its content wraps. Where even the longest words do not fit,
       * the table stays inside its container and those words overflow their cells. Needs a
       * rendered editor. Under `can()` it only checks that the table can be measured and
       * measures no columns, so it returns true also when the widths would not change, and
       * the check stays cheap.
       * @returns True if the table was measured, otherwise false
       * @example editor.commands.fitTableToContents()
       */
      fitTableToContents: () => ReturnType

      /**
       * Moves the selection to the next cell
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.goToNextCell()
       */
      goToNextCell: () => ReturnType

      /**
       * Moves the selection to the previous cell
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.goToPreviousCell()
       */
      goToPreviousCell: () => ReturnType

      /**
       * Try to fix the table structure if necessary
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.fixTables()
       */
      fixTables: () => ReturnType

      /**
       * Set a cell selection inside the current table
       * @param position The cell position
       * @returns True if the command was successful, otherwise false
       * @example editor.commands.setCellSelection({ anchorCell: 1, headCell: 2 })
       */
      setCellSelection: (position: { anchorCell: number; headCell?: number }) => ReturnType

      /**
       * Move a row to another index, with its cells, attributes and content
       *
       * Not available in a collaborative editor, where the y-sync plugin is active. An edit
       * another user makes in the moved cells at the same time would be lost.
       * @param options The index of the row, the index to move it to, whether to select it
       * afterwards (default true), and a position inside the table (default: the selection)
       * @returns True if the row was moved, otherwise false
       * @example editor.commands.moveRow({ from: 0, to: 2 })
       */
      moveRow: (options: TableMoveOptions) => ReturnType

      /**
       * Move a column to another index, with its cells, widths and content
       *
       * Not available in a collaborative editor, where the y-sync plugin is active. An edit
       * another user makes in the moved cells at the same time would be lost.
       * @param options The index of the column, the index to move it to, whether to select it
       * afterwards (default true), and a position inside the table (default: the selection)
       * @returns True if the column was moved, otherwise false
       * @example editor.commands.moveColumn({ from: 2, to: 0 })
       */
      moveColumn: (options: TableMoveOptions) => ReturnType

      /**
       * Select every cell of a row. Merged cells in it are selected whole, with the rows they
       * span.
       * @param options The index of the row and a position inside the table (default: the
       * selection), in the document as it is at this step of a chain
       * @returns True if the table has that row, otherwise false
       * @example editor.commands.selectRow({ index: 0 })
       */
      selectRow: (options: { index: number; pos?: number }) => ReturnType

      /**
       * Select every cell of a column. Merged cells in it are selected whole, with the columns
       * they span.
       * @param options The index of the column and a position inside the table (default: the
       * selection), in the document as it is at this step of a chain
       * @returns True if the table has that column, otherwise false
       * @example editor.commands.selectColumn({ index: 1 })
       */
      selectColumn: (options: { index: number; pos?: number }) => ReturnType

      /**
       * Insert a copy of a row right after it, with its cells' content and attributes. A row
       * with a cell that spans rows is not duplicated. With `select: false`, a cell selection
       * keeps its corner cells, so a copy inserted between them is selected too. A selection of
       * whole columns also grows to include a copy of the last row.
       * @param options The index of the row, whether to select the copy (default true), and a
       * position inside the table (default: the selection), in the document as it is at this
       * step of a chain
       * @returns True if the row was duplicated, otherwise false
       * @example editor.commands.duplicateRow({ index: 0 })
       */
      duplicateRow: (options: { index: number; select?: boolean; pos?: number }) => ReturnType

      /**
       * Insert a copy of a column right after it, with its cells' content, attributes and
       * widths. A column with a cell that spans columns is not duplicated. With `select: false`,
       * a cell selection keeps its corner cells, so a copy inserted between them is selected too.
       * A selection of whole rows also grows to include a copy of the last column.
       * @param options The index of the column, whether to select the copy (default true), and a
       * position inside the table (default: the selection), in the document as it is at this
       * step of a chain
       * @returns True if the column was duplicated, otherwise false
       * @example editor.commands.duplicateColumn({ index: 1 })
       */
      duplicateColumn: (options: { index: number; select?: boolean; pos?: number }) => ReturnType

      /**
       * Sort the rows of a table by the text in one column. Whole rows move, header rows
       * keep their places, and empty cells sort last. Runs of digits compare as whole
       * numbers, so "Item 2" comes before "Item 10", and case is ignored. A table with a cell
       * that spans rows is not sorted.
       *
       * Not available in a collaborative editor, where the y-sync plugin of the Collaboration
       * extension is active. The shared document has no way to move a row, so a sort would
       * delete and insert rows there, and an edit another user makes at the same time could
       * be lost.
       * @param options The index of the column, the direction (default 'asc'), and a position
       * inside the table (default: the selection). In a chain, `pos` is read in the document
       * as the commands before it left it.
       * @returns True if the order of the rows changes, otherwise false. Under `can()`,
       * whether it would change.
       * @example editor.commands.sortByColumn({ index: 0, direction: 'desc' })
       */
      sortByColumn: (options: {
        index: number
        direction?: 'asc' | 'desc'
        pos?: number
      }) => ReturnType
    }
  }

  interface Storage {
    table: TableStorage
  }
}

/**
 * What the table extension keeps at runtime, in `editor.storage.table`.
 */
export interface TableStorage {
  /**
   * Measures the content widths of a table's columns, which `fitTableToContents` fits the
   * table to.
   *
   * By default it measures the one element the editor view draws for the node. An extension
   * that draws a table in several elements, such as one per page, replaces it, for example
   * with widths it measured ahead of time. Returning `null` makes the command return
   * `false`, under `can()` too. Without a mounted editor the command returns `false` and
   * does not call this.
   */
  measureTableColumns: MeasureTableColumns
}

/**
 * This extension allows you to create tables.
 * @see https://www.tiptap.dev/api/nodes/table
 */
export const Table = Node.create<TableOptions>({
  name: 'table',

  // @ts-ignore
  addOptions() {
    return {
      HTMLAttributes: {},
      resizable: false,
      rowResizable: false,
      renderWrapper: false,
      handleWidth: 5,
      cellMinWidth: 25,
      defaultCellMinWidth: null,
      // TODO: fix
      View: TableView,
      lastColumnResizable: true,
      allowTableNodeSelection: false,
      markCursorCell: false,
    }
  },

  addAttributes() {
    return {
      /**
       * Whether the rows of this table may be dragged smaller than their content. Set it with
       * `setRowResizeBelowContent`.
       */
      rowResizeBelowContent: {
        default: false,
        parseHTML: element => element.hasAttribute(ROW_RESIZE_BELOW_CONTENT_ATTRIBUTE),
        renderHTML: attributes =>
          attributes.rowResizeBelowContent ? { [ROW_RESIZE_BELOW_CONTENT_ATTRIBUTE]: '' } : {},
      },
      /**
       * The padding of the table's cells, per side in pixels, as Word's `w:tblCellMar`. A
       * cell's own `padding` overrides it. Rendered as custom properties on the `<table>`
       * (see `CELL_PADDING_PROPERTIES`).
       */
      cellPadding: createCellPaddingAttribute(false),
      /**
       * The borders of the table, per side as CSS border shorthands, as Word's
       * `w:tblBorders`. A cell's own `borders` override them. Rendered as custom properties
       * on the `<table>` (see `TABLE_BORDER_PROPERTIES` and `CELL_BORDER_VALUES`).
       */
      borders: createBordersAttribute(TABLE_BORDER_PROPERTIES, false),
      /**
       * The table's width in percent of its container, or `null` for a table as wide as
       * its columns. With a width, each column's `colwidth` acts as its share of the sum.
       *
       * If another extension adds a `style` attribute that sets a width too, this one wins:
       * the editor and the HTML show the table at this width, and it resizes relatively.
       */
      relativeWidth: {
        default: null,
        parseHTML: parseTableWidth,
        // Rendered with the table's style in `renderHTML` and `TableView`.
        rendered: false,
      },
    }
  },

  addStorage() {
    return {
      measureTableColumns,
    }
  },

  content: 'tableRow+',

  tableRole: 'table',

  isolating: true,

  group: 'block',

  parseHTML() {
    return [{ tag: 'table' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const { colgroup, tableWidth, tableMinWidth } = createColGroup(node, {
      cellMinWidth: this.options.cellMinWidth,
      defaultCellMinWidth: this.options.defaultCellMinWidth ?? this.options.cellMinWidth,
    })

    const userStyles = HTMLAttributes.style as string | undefined
    const isRelative = getRelativeWidth(node) !== null

    function getTableStyle() {
      const computed = [
        tableWidth && `width: ${tableWidth}`,
        tableMinWidth && `min-width: ${tableMinWidth}`,
      ].filter(Boolean)

      if (!userStyles) {
        return computed.join('; ')
      }

      // A relative width is only stored here. It comes last, so it wins over a width in the
      // user's style, and the HTML shows the table as the editor does.
      return isRelative ? [userStyles, ...computed].join('; ') : userStyles
    }

    const customProperties = tableCustomProperties(node)

    const table: DOMOutputSpec = [
      'table',
      mergeAttributes(
        this.options.HTMLAttributes,
        HTMLAttributes,
        { style: getTableStyle() },
        customProperties ? { style: customProperties } : {},
      ),
      colgroup,
      ['tbody', 0],
    ]

    return this.options.renderWrapper ? ['div', { class: 'tableWrapper' }, table] : table
  },

  parseMarkdown: (token: MarkdownTableToken, h) => {
    const rows = []
    const alignments = Array.isArray(token.align) ? token.align : []

    if (token.header) {
      const headerCells: JSONContent[] = []

      token.header.forEach((cell, index) => {
        const align = normalizeTableCellAlign(alignments[index] ?? cell.align)
        const attrs = align ? { align } : {}

        headerCells.push(
          h.createNode('tableHeader', attrs, [
            { type: 'paragraph', content: h.parseInline(cell.tokens) },
          ]),
        )
      })

      rows.push(h.createNode('tableRow', {}, headerCells))
    }

    if (token.rows) {
      token.rows.forEach(row => {
        const bodyCells: JSONContent[] = []
        row.forEach((cell, index) => {
          const align = normalizeTableCellAlign(alignments[index] ?? cell.align)
          const attrs = align ? { align } : {}

          bodyCells.push(
            h.createNode('tableCell', attrs, [
              { type: 'paragraph', content: h.parseInline(cell.tokens) },
            ]),
          )
        })
        rows.push(h.createNode('tableRow', {}, bodyCells))
      })
    }

    return h.createNode('table', undefined, rows)
  },

  renderMarkdown: (node, h) => {
    return renderTableToMarkdown(node, h)
  },

  markdownTokenizer: {
    name: 'table',
    level: 'block' as const,
    start: (src: string) => {
      const lines = src.split('\n')
      if (lines.length < 2) return -1
      const sep = lines[1]
      if (!/^[ \t|:]*-[ \t|:-]*$/.test(sep) || !sep.includes('|')) return -1
      return lines[0].includes('|') ? 0 : -1
    },
    tokenize(src, _tokens, helper) {
      // Marked terminates a table block at a blank line. Slicing to the first
      // \n\n keeps helper.blockTokens isolated to the candidate table so it
      // cannot consume content that follows. When no blank line exists the
      // full remaining source is used and marked's own table regex determines
      // the boundary (it excludes headings, fences, blockquotes, etc.).
      const blankLineIndex = src.indexOf('\n\n')
      const candidate = blankLineIndex >= 0 ? src.slice(0, blankLineIndex) : src

      // A GFM table needs at least a header and a separator row (two lines).
      const candidateLines = candidate.split('\n')
      if (candidateLines.length < 2) return undefined

      // Guard: the second line must match a GFM delimiter row (dashes, colons,
      // pipes, spaces) AND must contain at least one '|'. A bare '---' matches
      // the dash pattern but is a setext heading marker, not a table separator.
      // Calling helper.blockTokens on non-table content contaminates the outer
      // lexer's inline queue with preprocessed (backslash-modified) content.
      const sep = candidateLines[1]
      if (!/^[ \t|:]*-[ \t|:-]*$/.test(sep) || !sep.includes('|')) return undefined

      const preprocessed = preprocessTablePipes(candidate)

      // Nothing to fix — let marked's built-in handle it.
      if (preprocessed === candidate) return undefined

      // Re-lex only the preprocessed candidate. The recursive call to our
      // tokenizer finds no unescaped pipes left inside code spans and returns
      // undefined, so marked's built-in table tokenizer produces
      // correctly-split cells.
      const block = helper.blockTokens(preprocessed)
      const tableToken = block[0]
      if (tableToken?.type !== 'table' || !tableToken.raw) return undefined

      // preprocessTablePipes only inserts backslashes (never adds or removes
      // newlines), so line N in preprocessed maps 1-to-1 to line N in src.
      // Use the token's line count to reconstruct raw from the original src so
      // marked advances its cursor by the correct amount.
      const lineCount = tableToken.raw.split('\n').length
      const raw = src.split('\n').slice(0, lineCount).join('\n')

      return { ...tableToken, raw }
    },
  },

  addCommands() {
    return {
      insertTable:
        ({ rows = 3, cols = 3, withHeaderRow = true, width } = {}) =>
        ({ tr, dispatch, editor }) => {
          const node = createTable(editor.schema, rows, cols, withHeaderRow, undefined, {
            relativeWidth: width,
          })

          if (dispatch) {
            const offset = tr.selection.from + 1

            tr.replaceSelectionWith(node)
              .scrollIntoView()
              .setSelection(TextSelection.near(tr.doc.resolve(offset)))
          }

          return true
        },
      addColumnBefore: () => runOnCurrentState(addColumnBefore),
      addColumnAfter: () => runOnCurrentState(addColumnAfter),
      deleteColumn:
        () =>
        ({ state, dispatch }) => {
          const table = findParentNodeClosestToPos(
            state.selection.$from,
            node => node.type.name === 'table',
          )

          return deleteColumn(
            state,
            dispatch &&
              (tr => {
                if (table) {
                  keepCursorInTable(tr, table.pos)
                }

                dispatch(tr)
              }),
          )
        },
      addRowBefore:
        () =>
        ({ state, dispatch }) => {
          return addRowBefore(state, dispatch)
        },
      addRowAfter:
        () =>
        ({ state, dispatch }) => {
          return addRowAfter(state, dispatch)
        },
      deleteRow:
        () =>
        ({ state, dispatch }) => {
          const table = findParentNodeClosestToPos(
            state.selection.$from,
            node => node.type.name === 'table',
          )

          return deleteRow(
            state,
            dispatch &&
              (tr => {
                if (table) {
                  keepCursorInTable(tr, table.pos)
                }

                dispatch(tr)
              }),
          )
        },
      deleteTable:
        () =>
        ({ state, dispatch }) => {
          return deleteTable(state, dispatch)
        },
      mergeCells: () => runOnCurrentState(mergeCells),
      splitCell: () => runOnCurrentState(splitCell),
      toggleHeaderColumn:
        () =>
        ({ state, dispatch }) => {
          return toggleHeader('column')(state, dispatch)
        },
      toggleHeaderRow:
        () =>
        ({ state, dispatch }) => {
          return toggleHeader('row')(state, dispatch)
        },
      setRowResizeBelowContent:
        enabled =>
        ({ tr, dispatch }) => {
          const tablePos = positionInTable(tr)
          const table = tablePos === null ? undefined : findTable(tr.doc.resolve(tablePos))

          if (!table || table.node.attrs.rowResizeBelowContent === enabled) {
            return false
          }

          if (dispatch) {
            tr.setNodeAttribute(table.pos, 'rowResizeBelowContent', enabled)

            // Turned off, the table's rows are no smaller than their content again. With the
            // same value, a row taller than its content keeps its height.
            if (!enabled) {
              table.node.forEach((row, offset) => {
                const height = normalizeRowHeight(row.attrs.rowHeight)

                if (height?.rule === 'exact') {
                  tr.setNodeAttribute(table.start + offset, 'rowHeight', {
                    ...height,
                    rule: 'atLeast',
                  })
                }
              })
            }
          }

          return true
        },
      toggleHeaderCell:
        () =>
        ({ state, dispatch }) => {
          return toggleHeaderCell(state, dispatch)
        },
      mergeOrSplit: () =>
        runOnCurrentState((state, dispatch) => {
          if (mergeCells(state, dispatch)) {
            return true
          }

          return splitCell(state, dispatch)
        }),
      setCellAttribute:
        (name, value) =>
        ({ tr, dispatch }) => {
          return setAttributesOnCells(tr, { [name]: value }, { keepNull: true }, !!dispatch)
        },
      setCellAttributes:
        attributes =>
        ({ tr, dispatch }) => {
          return setAttributesOnCells(tr, attributes, { keepNull: false }, !!dispatch)
        },
      clearCells:
        () =>
        ({ tr, dispatch }) => {
          const cells = getSelectedCells(tr.selection)
            .map(cell => ({
              ...cell,
              empty: cell.node.type.createAndFill(cell.node.attrs)?.content,
            }))
            .filter(({ node, empty }) => empty && !node.content.eq(empty))

          if (dispatch) {
            // Cells before others shrink, so map each position through the earlier replaces.
            const mapFrom = tr.mapping.maps.length

            cells.forEach(({ node, pos, empty }) => {
              const mapping = tr.mapping.slice(mapFrom)

              tr.replaceWith(mapping.map(pos + 1), mapping.map(pos + node.nodeSize - 1), empty!)
            })

            // A cursor inside the removed content would move to the next cell.
            if (!isCellSelection(tr.selection) && cells.length === 1) {
              const cellPos = tr.mapping.slice(mapFrom).map(cells[0].pos)
              const cellEnd = cellPos + tr.doc.nodeAt(cellPos)!.nodeSize
              const cursor = Selection.findFrom(tr.doc.resolve(cellPos + 1), 1, true)

              // Select the whole cell when its empty content has no place for a cursor.
              tr.setSelection(
                cursor && cursor.to < cellEnd ? cursor : CellSelection.create(tr.doc, cellPos),
              )
            }
          }

          return cells.length > 0
        },
      setTableCellPadding:
        padding =>
        ({ tr, dispatch }) =>
          setTableAttribute(
            tr,
            dispatch,
            'cellPadding',
            normalizeCellPadding,
            table => mergeCellPadding(table.attrs.cellPadding, padding),
            padding === null,
          ),
      setCellPadding:
        padding =>
        ({ tr, dispatch }) =>
          updateSelectedCells(
            tr,
            dispatch,
            'padding',
            normalizeCellPadding,
            cell => mergeCellPadding(cell.attrs.padding, padding),
            padding === null,
          ),
      setTableBorders:
        borders =>
        ({ tr, dispatch }) =>
          setTableAttribute(
            tr,
            dispatch,
            'borders',
            value => normalizeBorders(value, TABLE_BORDER_PROPERTIES),
            table => mergeBorders(table.attrs.borders, borders, TABLE_BORDER_PROPERTIES),
            borders === null,
          ),
      setCellBorders:
        borders =>
        ({ tr, dispatch }) =>
          updateSelectedCells(
            tr,
            dispatch,
            'borders',
            value => normalizeBorders(value, CELL_BORDER_PROPERTIES),
            cell => mergeBorders(cell.attrs.borders, borders, CELL_BORDER_PROPERTIES),
            borders === null,
          ),
      fitTableToContainer:
        () =>
        ({ tr, dispatch }) =>
          fitTableToContainer(tr, !!dispatch),
      distributeColumns:
        () =>
        ({ tr, dispatch }) =>
          distributeColumns(
            tr,
            !!dispatch,
            this.options.defaultCellMinWidth ?? this.options.cellMinWidth,
          ),
      fitTableToContents:
        () =>
        ({ editor, tr, view, dispatch }) =>
          // `isDestroyed` is also true while no view is mounted
          !editor.isDestroyed &&
          fitTableToContents(
            tr,
            view,
            this.storage.measureTableColumns,
            this.options.cellMinWidth,
            !!dispatch,
          ),
      goToNextCell:
        () =>
        ({ state, dispatch }) => {
          return goToNextCell(1)(state, dispatch)
        },
      goToPreviousCell:
        () =>
        ({ state, dispatch }) => {
          return goToNextCell(-1)(state, dispatch)
        },
      fixTables: () =>
        runOnCurrentState((state, dispatch) => {
          if (!dispatch) {
            return true
          }

          const tr = fixTables(state)

          if (tr) {
            dispatch(tr)
          }

          return true
        }),
      setCellSelection:
        position =>
        ({ tr, dispatch }) => {
          if (dispatch) {
            const selection = CellSelection.create(tr.doc, position.anchorCell, position.headCell)

            // @ts-ignore
            tr.setSelection(selection)
          }

          return true
        },
      // prosemirror-tables finds the rows to move through the selection, not through `pos`.
      moveRow: options => moveLine(true, options),
      moveColumn: options => moveLine(false, options),
      selectRow:
        ({ index, pos }) =>
        ({ tr, dispatch }) => {
          const tablePos = positionInTable(tr, pos)
          const selection =
            tablePos === null ? null : createLineSelection(tr.doc, { row: index }, tablePos)

          if (selection && dispatch) {
            tr.setSelection(selection)
          }

          return !!selection
        },
      duplicateRow:
        ({ index, select = true, pos }) =>
        ({ tr, dispatch }) => {
          const tablePos = positionInTable(tr, pos)

          return (
            tablePos !== null &&
            duplicateLine(tr, { row: index }, tablePos, { apply: !!dispatch, select })
          )
        },
      duplicateColumn:
        ({ index, select = true, pos }) =>
        ({ tr, dispatch }) => {
          const tablePos = positionInTable(tr, pos)

          return (
            tablePos !== null &&
            duplicateLine(tr, { column: index }, tablePos, { apply: !!dispatch, select })
          )
        },
      selectColumn:
        ({ index, pos }) =>
        ({ tr, dispatch }) => {
          const tablePos = positionInTable(tr, pos)
          const selection =
            tablePos === null ? null : createLineSelection(tr.doc, { column: index }, tablePos)

          if (selection && dispatch) {
            tr.setSelection(selection)
          }

          return !!selection
        },
      sortByColumn:
        ({ index, direction = 'asc', pos }) =>
        ({ tr, state, dispatch }) => {
          // The collaboration binding rebuilds the sorted rows in the shared document, also
          // rows that keep their index, so an edit made at the same time would be lost.
          if (isCollaborative(state)) {
            return false
          }

          return sortRowsByColumn(tr, { index, direction, pos }, !!dispatch)
        },
    }
  },

  addKeyboardShortcuts() {
    return {
      Tab: () => {
        if (this.editor.commands.goToNextCell()) {
          return true
        }

        if (!this.editor.can().addRowAfter()) {
          return false
        }

        return this.editor.chain().addRowAfter().goToNextCell().run()
      },
      'Shift-Tab': () => this.editor.commands.goToPreviousCell(),
      // Select all in a cell takes the cell first, then the table, then the document.
      'Mod-a': () => {
        const tr = selectAllInCell(this.editor.state)

        if (!tr) {
          return false
        }

        this.editor.view.dispatch(tr)

        return true
      },
      Backspace: deleteTableWhenAllCellsSelected,
      'Mod-Backspace': deleteTableWhenAllCellsSelected,
      Delete: deleteTableWhenAllCellsSelected,
      'Mod-Delete': deleteTableWhenAllCellsSelected,
    }
  },

  addProseMirrorPlugins() {
    const isResizable = this.options.resizable && this.editor.isEditable
    const { cellMinWidth } = this.options
    const defaultCellMinWidth = this.options.defaultCellMinWidth ?? cellMinWidth

    return [
      ...(isResizable
        ? [
            // Before `columnResizing`, so it takes over the drag in tables with a relative width.
            relativeColumnResizing({ cellMinWidth }),
            columnResizing({
              handleWidth: this.options.handleWidth,
              cellMinWidth,
              defaultCellMinWidth,
              // Let Tiptap render the table attributes.
              View: null,
              lastColumnResizable: this.options.lastColumnResizable,
            }),
          ]
        : []),
      // Registered also while read-only, since `setEditable()` keeps the plugin list.
      ...(this.options.rowResizable
        ? [
            rowResizing({
              handleWidth: this.options.handleWidth,
              injectCSS: this.editor.options.injectCSS,
              injectNonce: this.editor.options.injectNonce,
            }),
          ]
        : []),
      tableEditing({
        allowTableNodeSelection: this.options.allowTableNodeSelection,
      }),
      preserveCellSelectionOnContextMenu(),
      ...(this.options.markCursorCell ? [markCursorCell()] : []),
      cellEdges(),
    ]
  },

  addNodeView() {
    const View = this.options.View

    if (!View) {
      return null
    }

    return ({ node, view, HTMLAttributes }) => {
      // Padding and borders are no rendered attributes, as `renderHTML` adds them to the style.
      // The styles are joined, not merged, so TableView can keep their cascade.
      const style = tableViewStyle(node, this.options.HTMLAttributes.style, HTMLAttributes.style)
      const mergedAttributes = {
        ...mergeAttributes(this.options.HTMLAttributes, HTMLAttributes),
        ...(style ? { style } : {}),
      }

      return new View(node, this.options.cellMinWidth, view, mergedAttributes, {
        defaultCellMinWidth: this.options.defaultCellMinWidth ?? this.options.cellMinWidth,
        renderHTMLAttributes: next => {
          const rendered = getRenderedAttributes(next, this.editor.extensionManager.attributes)

          const nextStyle = tableViewStyle(next, this.options.HTMLAttributes.style, rendered.style)

          return {
            ...mergeAttributes(this.options.HTMLAttributes, rendered),
            ...(nextStyle ? { style: nextStyle } : {}),
          }
        },
      }) as NodeView
    }
  },

  extendNodeSchema(extension) {
    const context = {
      name: extension.name,
      options: extension.options,
      storage: extension.storage,
    }

    return {
      tableRole: callOrReturn(getExtensionField(extension, 'tableRole', context)),
    }
  },
})
