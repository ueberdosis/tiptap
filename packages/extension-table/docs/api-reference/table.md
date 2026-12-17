---
description: Look up the options, attributes, commands and storage of the Table node.
---

# Table

`Table` is the node for a whole table, with the name `table` in JSON and commands. It also brings the commands for rows, columns and cells.

## Import

[`TableKit`](./table-kit.md) registers this node and the three it needs. To register them yourself, add all four:

```ts
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const extensions = [StarterKit, Table, TableRow, TableHeader, TableCell]
```

The types named on this page come from the same package, except `EditorView`, which comes from `@tiptap/pm/view`. The package also exports `TableOptions`, for the options, and `TableMoveOptions`, for `moveRow()` and `moveColumn()`.

## Options

Set the options through `TableKit`:

```ts
TableKit.configure({ table: { resizable: true } })
```

| Option                    | Type                        | Default     | Description                                                                                                                                                     |
| ------------------------- | --------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resizable`               | `boolean`                   | `false`     | Lets the user [drag column borders](../size/widths.md#let-users-resize-columns)                                                                                 |
| `rowResizable`            | `boolean`                   | `false`     | Lets the user [drag row borders](../size/heights.md#let-users-resize-rows)                                                                                      |
| `lastColumnResizable`     | `boolean`                   | `true`      | Whether the user can also drag the right border of the table                                                                                                    |
| `handleWidth`             | `number`                    | `5`         | How close to a column or row border the pointer has to be to drag it, in pixels                                                                                 |
| `cellMinWidth`            | `number`                    | `25`        | The [narrowest](../size/widths.md#minimum-widths) the user can drag a column, in pixels                                                                         |
| `defaultCellMinWidth`     | `number \| null`            | `null`      | The [minimum width](../size/widths.md#minimum-widths) of a column without a stored width, as in a new table, in pixels. With `null`, the same as `cellMinWidth` |
| `allowTableNodeSelection` | `boolean`                   | `false`     | Lets you [select a table as one block](../cells/select.md#select-a-table-as-one-block)                                                                          |
| `markCursorCell`          | `boolean`                   | `false`     | Marks the [cell with the cursor](../guides/style.md#cell-with-the-cursor) for your CSS                                                                          |
| `renderWrapper`           | `boolean`                   | `false`     | Puts a `<div class="tableWrapper">` around the table in `getHTML()`, so [wide tables scroll](../guides/html-and-markdown.md#let-wide-tables-scroll)             |
| `View`                    | A node view class or `null` | `TableView` | The class that renders a table in the editor. See [Custom table view](../guides/custom-view.md)                                                                 |
| `HTMLAttributes`          | `Record<string, any>`       | `{}`        | HTML attributes for the `<table>`, such as a class, in the editor and in `getHTML()`                                                                            |

## Attributes

The table node stores these attributes. The widths of its columns are in the [attributes of the cells](./table-cell.md#attributes).

| Attribute               | Type                   | Default | Description                                                                                                                                              | HTML                                                   |
| ----------------------- | ---------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `relativeWidth`         | `number \| null`       | `null`  | The [width in percent](../size/widths.md#width-in-percent). With `null`, the stored widths of the columns decide, or your stylesheet when there are none | `width` in the `style`, in percent                     |
| `cellPadding`           | `CellPadding \| null`  | `null`  | The [padding of all cells](../cells/padding.md#whole-table) in pixels, with the sides `top`, `right`, `bottom` and `left`                                | `--tt-table-cell-padding-top` and so on in the `style` |
| `borders`               | `TableBorders \| null` | `null`  | The [borders of the table](../cells/borders.md#whole-table) as CSS borders, with the sides `top`, `bottom`, `start`, `end`, `insideH` and `insideV`      | `--tt-table-border-top` and so on in the `style`       |
| `rowResizeBelowContent` | `boolean`              | `false` | Whether the user can drag rows [smaller than their content](../size/clipped-content.md#let-users-drag-a-row-below-its-content)                           | `data-tt-row-resize-below-content`                     |

## Commands

Most commands act on the cell with the cursor, or on the selected cells. Outside a table, they do nothing and return `false`. To find out whether one can run, see [Disable a button](../guides/toolbar.md#disable-a-button).

Rows and columns are counted from 0. `pos` is for a table the cursor is not in: a position in the document, as [Drag handle](../rows-and-columns/move-and-duplicate.md#drag-handle) explains. Arguments with a `?` can be left out.

### Table

| Command                                                 | Description                                                                                                                             |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `insertTable({ rows?, cols?, withHeaderRow?, width? })` | [Inserts a table](../rows-and-columns/add-and-delete.md#insert-a-table), by default with three rows and columns                         |
| `deleteTable()`                                         | [Deletes the table](../rows-and-columns/add-and-delete.md#delete)                                                                       |
| `fixTables()`                                           | [Repairs all tables](../guides/html-and-markdown.md#repair-a-broken-table) with a broken structure, such as rows of different lengths   |
| `setTableCellPadding(padding)`                          | Sets the [padding of all cells](../cells/padding.md#whole-table), such as `{ top: 12 }`. Takes a `CellPaddingChange` or `null`          |
| `setTableBorders(borders)`                              | Sets the [borders of the table](../cells/borders.md#whole-table), such as `{ insideV: 'none' }`. Takes a `TableBordersChange` or `null` |
| `fitTableToContainer()`                                 | Makes the table [as wide as the editor](../size/widths.md#fit-and-distribute-columns)                                                   |
| `fitTableToContents()`                                  | Makes the columns [as wide as their content](../size/widths.md#fit-and-distribute-columns)                                              |
| `distributeColumns()`                                   | Gives all columns [the same width](../size/widths.md#fit-and-distribute-columns)                                                        |
| `setRowResizeBelowContent(enabled)`                     | Sets whether the user can drag rows [smaller than their content](../size/clipped-content.md#let-users-drag-a-row-below-its-content)     |

### Rows and columns

| Command                                     | Description                                                                                  |
| ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `addRowBefore()`                            | [Adds a row](../rows-and-columns/add-and-delete.md#add) above                                |
| `addRowAfter()`                             | Adds a row below                                                                             |
| `addColumnBefore()`                         | Adds a column to the left                                                                    |
| `addColumnAfter()`                          | Adds a column to the right                                                                   |
| `deleteRow()`                               | [Deletes the row](../rows-and-columns/add-and-delete.md#delete)                              |
| `deleteColumn()`                            | Deletes the column                                                                           |
| `moveRow({ from, to, select?, pos? })`      | [Moves a row](../rows-and-columns/move-and-duplicate.md#move) to another index               |
| `moveColumn({ from, to, select?, pos? })`   | Moves a column to another index                                                              |
| `duplicateRow({ index, select?, pos? })`    | [Inserts a copy of a row](../rows-and-columns/move-and-duplicate.md#duplicate) below it      |
| `duplicateColumn({ index, select?, pos? })` | Inserts a copy of a column to its right                                                      |
| `sortByColumn({ index, direction?, pos? })` | [Sorts the rows](../rows-and-columns/sort.md) by the text in one column, `'asc'` or `'desc'` |
| `toggleHeaderRow()`                         | Turns the first row into [header cells](../cells/header-cells.md#header-row), or back        |
| `toggleHeaderColumn()`                      | Turns the first column into [header cells](../cells/header-cells.md#header-column), or back  |

### Selection

| Command                                       | Description                                                                                                |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `selectRow({ index, pos? })`                  | [Selects a row](../cells/select.md#select-a-row-or-column)                                                 |
| `selectColumn({ index, pos? })`               | Selects a column                                                                                           |
| `setCellSelection({ anchorCell, headCell? })` | Selects a [rectangle of cells](../cells/select.md#select-certain-cells) between the positions of two cells |
| `goToNextCell()`                              | [Moves to the next cell](../rows-and-columns/add-and-delete.md#move-between-cells) and selects its content |
| `goToPreviousCell()`                          | Moves to the previous cell and selects its content                                                         |

### Cells

| Command                         | Description                                                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `mergeCells()`                  | [Merges](../cells/merge-and-split.md#merge) the selected cells into one                                                                |
| `splitCell()`                   | [Splits](../cells/merge-and-split.md#split) a merged cell                                                                              |
| `mergeOrSplit()`                | Merges the selected cells, or splits a merged cell                                                                                     |
| `clearCells()`                  | [Removes the content](../cells/select.md#empty-cells) and keeps the cells                                                              |
| `toggleHeaderCell()`            | Turns cells into [header cells](../cells/header-cells.md#single-cells), or back                                                        |
| `setCellAttribute(name, value)` | Sets an [attribute](../cells/attributes.md), such as the background color                                                              |
| `setCellAttributes(attributes)` | Sets [several attributes](../cells/attributes.md#several-attributes-at-once) at once                                                   |
| `setCellPadding(padding)`       | Sets the [padding of cells](../cells/padding.md#selected-cells), such as `{ left: 24 }`. Takes a `CellPaddingChange` or `null`         |
| `setCellBorders(borders)`       | Sets the [borders of cells](../cells/borders.md#selected-cells), such as `{ bottom: 'hidden' }`. Takes a `CellBordersChange` or `null` |

A [row height](../size/heights.md#set-or-remove-a-height) and a [width in percent](../size/widths.md#width-in-percent) have no command of their own. Set them with `updateAttributes()`.

## Storage

`editor.storage.table` holds one function, `measureTableColumns`. `fitTableToContents()` calls it to find out how wide the content of each column is.

By default, it measures the one `<table>` element of the table. An extension that draws a table in several elements, such as one per printed page, has to replace it. In this example, `getMeasuredWidths()` stands for your own function that returns the widths for a table:

```ts
import type { TableColumnMeasurement } from '@tiptap/extension-table'

function getMeasuredWidths(tablePos: number): TableColumnMeasurement {
  // A table with two columns, in pixels
  return { containerWidth: 600, min: [48, 52], max: [180, 96] }
}

editor.storage.table.measureTableColumns = (view, tablePos) => getMeasuredWidths(tablePos)
```

The function has the type `MeasureTableColumns` and gets these arguments:

| Argument   | Type                   | Description                                                                             |
| ---------- | ---------------------- | --------------------------------------------------------------------------------------- |
| `view`     | `EditorView`           | The view of the editor                                                                  |
| `tablePos` | `number`               | The position of the table in the document                                               |
| `options`  | `{ measure: boolean }` | `measure` is `false` under `can()`, where `min` and `max` can be empty to save the work |

It returns an object with these widths in pixels, or `null` when it cannot measure the table. The command then returns `false`. An entry in `min` or `max` is `undefined` when no cell gives its column a width.

| Property         | Type                         | Description                                                                       |
| ---------------- | ---------------------------- | --------------------------------------------------------------------------------- |
| `containerWidth` | `number`                     | The width that is available for the table                                         |
| `min`            | `Array<number \| undefined>` | The width of the longest word in each column, one entry per column                |
| `max`            | `Array<number \| undefined>` | The width of the content of each column without line breaks, one entry per column |
