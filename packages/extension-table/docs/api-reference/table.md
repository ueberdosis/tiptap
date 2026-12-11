---
description: The Table node with all its options, attributes and commands.
---

# Table

Table is the node that holds the rows of a table. It brings the table commands and the options for resizing and rendering.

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
| `handleWidth`             | `number`                     | `5`         | How close to a border, in pixels, the pointer has to be to start a resize                                                                                    |
| `lastColumnResizable`     | `boolean`                    | `true`      | Whether the right border of the last column can be dragged. See [Table and column widths](../size/widths.md)                                                 |
| `allowTableNodeSelection` | `boolean`                    | `false`     | Keeps a node selection of the whole table as one node, instead of turning it into a selection of all its cells. See [Select cells](../cells/select.md)       |
| `markCursorCell`          | `boolean`                    | `false`     | Marks the cell with the cursor with `data-tt-cursor-cell`, so your CSS can highlight it. See [Style tables](../guides/style.md)                              |
| `renderWrapper`           | `boolean`                    | `false`     | Wraps each table in `<div class="tableWrapper">` in `getHTML()`. See [HTML and Markdown](../guides/html-and-markdown.md)                                     |
| `View`                    | A node view class, or `null` | `TableView` | The class that renders the table in the editor. See [Custom table view](../guides/custom-view.md)                                                            |

## Attributes

Each table stores these attributes in the document. Set them with the commands linked in the description, or with `updateAttributes('table', { ... })` while the cursor is in the table.

| Attribute               | Type                                                          | Default | Description                                                                                                                   | HTML                                                                                                  |
| ----------------------- | ------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `cellPadding`           | `{ top?, right?, bottom?, left? } \| null`                    | `null`  | The padding of the table's cells per side, in pixels. See [Cell padding](../cells/padding.md)                                 | `--tt-table-cell-padding-top`, `--tt-table-cell-padding-right` and so on, in the `style` of `<table>` |
| `borders`               | `{ top?, bottom?, start?, end?, insideH?, insideV? } \| null` | `null`  | The table's borders as CSS border shorthands, its outer sides and the lines between cells. See [Borders](../cells/borders.md) | `--tt-table-border-top`, `--tt-table-border-inside-h` and so on, in the `style` of `<table>`          |
| `rowResizeBelowContent` | `boolean`                                                     | `false` | Whether the user can drag a row smaller than its content. See [Content taller than its row](../size/clipped-content.md)       | `data-tt-row-resize-below-content` on `<table>`, only when `true`                                     |

## Commands

Call a command as `editor.chain().focus().addRowAfter().run()` from a button, or `editor.commands.addRowAfter()` in code. `editor.can().addRowAfter()` returns `false` where the command cannot run. Each link goes to the page with the command's arguments and an example.

| Command                      | What it does                                                       | Page                                                                            |
| ---------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `insertTable()`              | Inserts a table                                                    | [Add and delete](../rows-and-columns/add-and-delete.md#inserttable)             |
| `addRowBefore()`             | Adds a row above                                                   | [Add and delete](../rows-and-columns/add-and-delete.md#addrowbefore)            |
| `addRowAfter()`              | Adds a row below                                                   | [Add and delete](../rows-and-columns/add-and-delete.md#addrowafter)             |
| `addColumnBefore()`          | Adds a column to the left                                          | [Add and delete](../rows-and-columns/add-and-delete.md#addcolumnbefore)         |
| `addColumnAfter()`           | Adds a column to the right                                         | [Add and delete](../rows-and-columns/add-and-delete.md#addcolumnafter)          |
| `deleteRow()`                | Deletes the selected rows                                          | [Add and delete](../rows-and-columns/add-and-delete.md#deleterow)               |
| `deleteColumn()`             | Deletes the selected columns                                       | [Add and delete](../rows-and-columns/add-and-delete.md#deletecolumn)            |
| `deleteTable()`              | Deletes the table                                                  | [Add and delete](../rows-and-columns/add-and-delete.md#deletetable)             |
| `goToNextCell()`             | Moves the cursor to the next cell                                  | [Add and delete](../rows-and-columns/add-and-delete.md#gotonextcell)            |
| `goToPreviousCell()`         | Moves the cursor to the previous cell                              | [Add and delete](../rows-and-columns/add-and-delete.md#gotopreviouscell)        |
| `sortByColumn()`             | Sorts the rows by the text in one column                           | [Sort](../rows-and-columns/sort.md#sortbycolumn)                                |
| `moveRow()`                  | Moves a row to another index                                       | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#moverow)         |
| `moveColumn()`               | Moves a column to another index                                    | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#movecolumn)      |
| `duplicateRow()`             | Inserts a copy of a row after it                                   | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#duplicaterow)    |
| `duplicateColumn()`          | Inserts a copy of a column after it                                | [Move and duplicate](../rows-and-columns/move-and-duplicate.md#duplicatecolumn) |
| `toggleHeaderRow()`          | Turns the first row into header cells, or back                     | [Header cells](../cells/header-cells.md#toggleheaderrow)                        |
| `toggleHeaderColumn()`       | Turns the first column into header cells, or back                  | [Header cells](../cells/header-cells.md#toggleheadercolumn)                     |
| `toggleHeaderCell()`         | Turns the selected cells into header cells, or back                | [Header cells](../cells/header-cells.md#toggleheadercell)                       |
| `setRowResizeBelowContent()` | Lets rows of the table get smaller than their content, or stops it | [Clipped content](../size/clipped-content.md#setrowresizebelowcontent)          |
| `selectRow()`                | Selects every cell of a row                                        | [Select](../cells/select.md#selectrow)                                          |
| `selectColumn()`             | Selects every cell of a column                                     | [Select](../cells/select.md#selectcolumn)                                       |
| `setCellSelection()`         | Selects cells from code                                            | [Select](../cells/select.md#setcellselection)                                   |
| `clearCells()`               | Empties the selected cells                                         | [Select](../cells/select.md#clearcells)                                         |
| `mergeCells()`               | Merges the selected cells                                          | [Merge and split](../cells/merge-and-split.md#mergecells)                       |
| `splitCell()`                | Splits a merged cell                                               | [Merge and split](../cells/merge-and-split.md#splitcell)                        |
| `mergeOrSplit()`             | Merges, or splits when there is nothing to merge                   | [Merge and split](../cells/merge-and-split.md#mergeorsplit)                     |
| `setCellAttribute()`         | Sets an attribute on the selected cells                            | [Attributes](../cells/attributes.md#setcellattribute)                           |
| `setCellAttributes()`        | Sets several attributes on the selected cells at once              | [Attributes](../cells/attributes.md#setcellattributes)                          |
| `setTableCellPadding()`      | Sets the padding of the cells of the table                         | [Padding](../cells/padding.md#settablecellpadding)                              |
| `setCellPadding()`           | Changes the own padding of the selected cells, side by side        | [Padding](../cells/padding.md#setcellpadding)                                   |
| `setTableBorders()`          | Sets the borders of the table                                      | [Borders](../cells/borders.md#settableborders)                                  |
| `setCellBorders()`           | Changes the own borders of the selected cells, side by side        | [Borders](../cells/borders.md#setcellborders)                                   |
| `fixTables()`                | Repairs the structure of every table                               | [HTML and Markdown](../guides/html-and-markdown.md#repair-a-broken-table)       |

Keyboard shortcuts are listed on [Keyboard shortcuts](./keyboard-shortcuts.md).
