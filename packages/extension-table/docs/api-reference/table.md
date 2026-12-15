---
description: Every option, attribute, command and storage field of the Table node.
---

# Table

Table is the node that holds the rows of a table. It brings all table commands and the options for resizing and rendering.

## Import

[TableKit](./table-kit.md) adds Table together with the row and cell nodes, and [Install tables](../install.md) shows how. To register the nodes one by one, import each from its own entry point:

```ts
import { Table } from '@tiptap/extension-table/table'
import { TableRow } from '@tiptap/extension-table/row'
import { TableCell } from '@tiptap/extension-table/cell'
import { TableHeader } from '@tiptap/extension-table/header'

const extensions = [Table.configure({ resizable: true }), TableRow, TableCell, TableHeader]
```

The node is named `table` and renders as `<table>`. It holds one or more rows.

## Options

Pass options under `table` in `TableKit.configure()`, such as `TableKit.configure({ table: { resizable: true } })`, or to `Table.configure()`.

| Option                    | Type                         | Default     | Description                                                                                                                                                  |
| ------------------------- | ---------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `HTMLAttributes`          | `Record<string, any>`        | `{}`        | Attributes for the `<table>` element, in the editor and in `getHTML()`. See [Style tables](../guides/style.md)                                               |
| `resizable`               | `boolean`                    | `false`     | Lets the user drag column borders. See [Let users resize columns](../size/widths.md#let-users-resize-columns)                                                |
| `rowResizable`            | `boolean`                    | `false`     | Lets the user drag the bottom edge of a row, and double-click it to remove the height. See [Let users resize rows](../size/heights.md#let-users-resize-rows) |
| `cellMinWidth`            | `number`                     | `25`        | The smallest width in pixels the user can drag a column to. See [Table and column widths](../size/widths.md)                                                 |
| `defaultCellMinWidth`     | `number \| null`             | `null`      | The smallest width in pixels of a column without a stored width. `null` uses `cellMinWidth`. See [Minimum widths](../size/widths.md#minimum-widths)          |
| `handleWidth`             | `number`                     | `5`         | How close to a border, in pixels, the pointer has to be to start a resize                                                                                    |
| `lastColumnResizable`     | `boolean`                    | `true`      | Whether the right border of the last column can be dragged. See [Table and column widths](../size/widths.md)                                                 |
| `allowTableNodeSelection` | `boolean`                    | `false`     | Keeps a node selection of the whole table as one node, instead of turning it into a selection of all its cells. See [Select cells](../cells/select.md)       |
| `markCursorCell`          | `boolean`                    | `false`     | Marks the cell with the cursor with `data-tt-cursor-cell`, so your CSS can highlight it. See [Style tables](../guides/style.md)                              |
| `renderWrapper`           | `boolean`                    | `false`     | Wraps each table in `<div class="tableWrapper">` in `getHTML()`. See [Tables in JSON, HTML and Markdown](../guides/html-and-markdown.md)                     |
| `View`                    | A node view class, or `null` | `TableView` | The class that renders the table in the editor. See [Custom table view](../guides/custom-view.md)                                                            |

## Attributes

Each table stores these attributes in the document. Set them with the commands linked in the description, or with `updateAttributes('table', { ... })` while the cursor is in the table.

| Attribute               | Type                                                          | Default | Description                                                                                                                                                  | HTML                                                                                                  |
| ----------------------- | ------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `relativeWidth`         | `number \| null`                                              | `null`  | The width of the table in percent of its container, or `null` for a table as wide as its columns. See [Width in percent](../size/widths.md#width-in-percent) | `width` in percent, in the `style` of `<table>`                                                       |
| `cellPadding`           | `{ top?, right?, bottom?, left? } \| null`                    | `null`  | The padding of the table's cells per side, in pixels. See [Cell padding](../cells/padding.md)                                                                | `--tt-table-cell-padding-top`, `--tt-table-cell-padding-right` and so on, in the `style` of `<table>` |
| `borders`               | `{ top?, bottom?, start?, end?, insideH?, insideV? } \| null` | `null`  | The table's borders as CSS border shorthands, its outer sides and the lines between cells. See [Cell borders](../cells/borders.md)                           | `--tt-table-border-top`, `--tt-table-border-inside-h` and so on, in the `style` of `<table>`          |
| `rowResizeBelowContent` | `boolean`                                                     | `false` | Whether the user can drag a row smaller than its content. See [Clipped content](../size/clipped-content.md#let-users-drag-a-row-below-its-content)           | `data-tt-row-resize-below-content` on `<table>`, only when `true`                                     |

## Commands

Call a command as `editor.chain().focus().addRowAfter().run()` from a button, or `editor.commands.addRowAfter()` in code. `editor.can().addRowAfter()` returns `false` where the command cannot run, except for [`deleteRow()` and `deleteColumn()`](../guides/toolbar.md#delete-rows-and-columns) with all rows or columns selected. Each link goes to the page that explains the command, with its arguments.

| Command                      | What it does                                                       | Page                                                                                      |
| ---------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `insertTable()`              | Inserts a table                                                    | [Add and delete](../rows-and-columns/add-and-delete.md#insert-a-table)                    |
| `addRowBefore()`             | Adds a row above                                                   | [Add and delete](../rows-and-columns/add-and-delete.md#add)                               |
| `addRowAfter()`              | Adds a row below                                                   | [Add and delete](../rows-and-columns/add-and-delete.md#add)                               |
| `addColumnBefore()`          | Adds a column to the left                                          | [Add and delete](../rows-and-columns/add-and-delete.md#add)                               |
| `addColumnAfter()`           | Adds a column to the right                                         | [Add and delete](../rows-and-columns/add-and-delete.md#add)                               |
| `deleteRow()`                | Deletes the selected rows                                          | [Add and delete](../rows-and-columns/add-and-delete.md#delete)                            |
| `deleteColumn()`             | Deletes the selected columns                                       | [Add and delete](../rows-and-columns/add-and-delete.md#delete)                            |
| `deleteTable()`              | Deletes the table                                                  | [Add and delete](../rows-and-columns/add-and-delete.md#delete)                            |
| `goToNextCell()`             | Moves to the next cell                                             | [Add and delete](../rows-and-columns/add-and-delete.md#move-between-cells)                |
| `goToPreviousCell()`         | Moves to the previous cell                                         | [Add and delete](../rows-and-columns/add-and-delete.md#move-between-cells)                |
| `sortByColumn()`             | Sorts the rows by the text in one column                           | [Sort](../rows-and-columns/sort.md#command-options)                                       |
| `moveRow()`                  | Moves a row to another index                                       | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#command-options)           |
| `moveColumn()`               | Moves a column to another index                                    | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#command-options)           |
| `duplicateRow()`             | Inserts a copy of a row after it                                   | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#command-options)           |
| `duplicateColumn()`          | Inserts a copy of a column after it                                | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#command-options)           |
| `toggleHeaderRow()`          | Turns the first row into header cells, or back                     | [Header cells](../cells/header-cells.md#header-row)                                       |
| `toggleHeaderColumn()`       | Turns the first column into header cells, or back                  | [Header cells](../cells/header-cells.md#header-column)                                    |
| `toggleHeaderCell()`         | Turns the selected cells into header cells, or back                | [Header cells](../cells/header-cells.md#single-cells)                                     |
| `distributeColumns()`        | Makes all columns equally wide                                     | [Widths](../size/widths.md#fit-and-distribute-columns)                                    |
| `fitTableToContainer()`      | Makes the table as wide as its container                           | [Widths](../size/widths.md#fit-and-distribute-columns)                                    |
| `fitTableToContents()`       | Makes each column as wide as its content                           | [Widths](../size/widths.md#fit-and-distribute-columns)                                    |
| `setRowResizeBelowContent()` | Lets rows of the table get smaller than their content, or stops it | [Clipped content](../size/clipped-content.md#let-users-drag-a-row-below-its-content)      |
| `selectRow()`                | Selects every cell of a row                                        | [Select](../cells/select.md#select-a-row-or-column)                                       |
| `selectColumn()`             | Selects every cell of a column                                     | [Select](../cells/select.md#select-a-row-or-column)                                       |
| `setCellSelection()`         | Selects cells from code                                            | [Select](../cells/select.md#select-certain-cells)                                         |
| `clearCells()`               | Empties the selected cells                                         | [Select](../cells/select.md#empty-cells)                                                  |
| `mergeCells()`               | Merges the selected cells                                          | [Merge and split](../cells/merge-and-split.md#merge)                                      |
| `splitCell()`                | Splits a merged cell                                               | [Merge and split](../cells/merge-and-split.md#split)                                      |
| `mergeOrSplit()`             | Merges, or splits when there is nothing to merge                   | [Merge and split](../cells/merge-and-split.md#one-button-for-both)                        |
| `setCellAttribute()`         | Sets an attribute on the selected cells                            | [Attributes](../cells/attributes.md)                                                      |
| `setCellAttributes()`        | Sets several attributes on the selected cells at once              | [Attributes](../cells/attributes.md#several-attributes-at-once)                           |
| `setTableCellPadding()`      | Sets the padding of the cells of the table                         | [Padding](../cells/padding.md#whole-table)                                                |
| `setCellPadding()`           | Sets the padding of the selected cells, per side                   | [Padding](../cells/padding.md#selected-cells)                                             |
| `setTableBorders()`          | Sets the borders of the table                                      | [Cell borders](../cells/borders.md#whole-table)                                           |
| `setCellBorders()`           | Sets the borders of the selected cells, per side                   | [Cell borders](../cells/borders.md#selected-cells)                                        |
| `fixTables()`                | Repairs the structure of every table                               | [Tables in JSON, HTML and Markdown](../guides/html-and-markdown.md#repair-a-broken-table) |

## Storage

`editor.storage.table.measureTableColumns` is the function [`fitTableToContents()`](../size/widths.md#fit-and-distribute-columns) uses to measure a table. Replace it when your extension draws one table in several `<table>` elements, such as one per page, because the default measures only one:

```ts
import type { MeasureTableColumns } from '@tiptap/extension-table'

const measureTableColumns: MeasureTableColumns = (view, tablePos, { measure }) => {
  if (!measure) {
    return { containerWidth: 600, min: [], max: [] }
  }

  return { containerWidth: 600, min: [40, 60], max: [120, 340] }
}

editor.storage.table.measureTableColumns = measureTableColumns
```

`editor` is your editor, and the numbers stand for widths your extension measured in pixels, here for a table with two columns. The function gets these arguments:

| Argument          | Type         | Description                                                 |
| ----------------- | ------------ | ----------------------------------------------------------- |
| `view`            | `EditorView` | The editor view                                             |
| `tablePos`        | `number`     | The position of the table in `view.state.doc`               |
| `options.measure` | `boolean`    | `false` under `can()`, where `min` and `max` can stay empty |

It returns `null` when the table cannot be measured, which makes the command return `false`. Otherwise it returns these fields, with one entry in `min` and `max` for each column. With another number of entries, the command returns `false` too.

| Field            | Type                      | Description                                                                                     |
| ---------------- | ------------------------- | ----------------------------------------------------------------------------------------------- |
| `containerWidth` | `number`                  | The width available to the table                                                                |
| `min`            | `(number \| undefined)[]` | The width of the longest word in each column, `undefined` when no cell gives the column a width |
| `max`            | `(number \| undefined)[]` | The width each column needs without wrapping, `undefined` when no cell gives the column a width |
