# Table extension

Table is the node that holds the rows of a table. It brings the table commands, the keyboard shortcuts and the options for resizing and rendering. [TableKit](./table-kit.md) adds it together with the row and cell nodes.

## Install

Table is part of the `@tiptap/extension-table` package. [Install tables](../install.md) adds it with [TableKit](./table-kit.md) and has the complete example. To register the node without TableKit, import it from its own entry point. A table also needs the row and cell nodes, so register them next to it:

```ts
import { Table } from '@tiptap/extension-table/table'
import { TableRow } from '@tiptap/extension-table/row'
import { TableCell } from '@tiptap/extension-table/cell'
import { TableHeader } from '@tiptap/extension-table/header'

const extensions = [Table, TableRow, TableCell, TableHeader]
```

## Options

Pass these options under `table` in `TableKit.configure()`, or to `Table.configure()`:

```ts
TableKit.configure({
  table: { resizable: true, HTMLAttributes: { class: 'report-table' } },
})
```

| Option                    | Type                         | Default     | Description                                                                                                                                        |
| ------------------------- | ---------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HTMLAttributes`          | `Record<string, any>`        | `{}`        | Attributes for the `<table>` element, in the editor and in `getHTML()`. See [Style tables](../appearance/style.md#classes)                         |
| `resizable`               | `boolean`                    | `false`     | Lets the user drag column borders to resize columns. See [Column widths](../appearance/column-widths.md#let-users-resize-columns)                  |
| `cellMinWidth`            | `number`                     | `25`        | The smallest width of a column in pixels. See [How wide a column is](../appearance/column-widths.md#how-wide-a-column-is)                          |
| `handleWidth`             | `number`                     | `5`         | How close to a border, in pixels, the pointer has to be to start a resize                                                                          |
| `lastColumnResizable`     | `boolean`                    | `true`      | Whether the right border of the last column can be dragged                                                                                         |
| `allowTableNodeSelection` | `boolean`                    | `false`     | Lets the table be selected as one node. See [Select the whole table](../structure/select-and-merge-cells.md#select-the-whole-table)                |
| `renderWrapper`           | `boolean`                    | `false`     | Wraps each table in `<div class="tableWrapper">` in `getHTML()`. See [The wrapper in saved HTML](../appearance/style.md#the-wrapper-in-saved-html) |
| `View`                    | A node view class, or `null` | `TableView` | The class that renders the table in the editor. See [Custom view](#custom-view)                                                                    |

## Custom view

The `View` option sets the class that renders a table in the editor. The default, `TableView`, renders the `<div class="tableWrapper">` with the `<table>` in it, and keeps the table's `<colgroup>` and width in step with the column widths while the user resizes.

To change what the editor renders around a table, extend `TableView` and pass the constructor's arguments on to it. In the subclass, `this.dom` is the wrapper element and `this.table` the `<table>`. This view adds a class to the wrapper:

```ts
import { TableKit, TableView } from '@tiptap/extension-table'

class ReportTableView extends TableView {
  constructor(node, cellMinWidth, view, HTMLAttributes) {
    super(node, cellMinWidth, view, HTMLAttributes)
    this.dom.classList.add('report-table-wrapper')
  }
}

TableKit.configure({
  table: { View: ReportTableView },
})
```

With `View: null`, the editor shows the table as the same HTML that `getHTML()` returns for it. The editor then has no wrapper unless `renderWrapper` is `true`.

## Commands

Each command is described on the page of its task. All of them work in a chain, such as `editor.chain().focus().addRowAfter().run()`, and with `editor.can()`, which returns `false` where a command cannot run. [Build a toolbar](../structure/rows-and-columns.md#build-a-toolbar) shows both.

| Command                                     | What it does                                             | Page                                                                              |
| ------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `insertTable()`                             | Inserts a table                                          | [Rows and columns](../structure/rows-and-columns.md#inserttable)                  |
| `addRowBefore()`, `addRowAfter()`           | Adds a row above or below                                | [Rows and columns](../structure/rows-and-columns.md#addrowbefore)                 |
| `addColumnBefore()`, `addColumnAfter()`     | Adds a column left or right                              | [Rows and columns](../structure/rows-and-columns.md#addcolumnbefore)              |
| `deleteRow()`, `deleteColumn()`             | Deletes the selected rows or columns                     | [Rows and columns](../structure/rows-and-columns.md#deleterow)                    |
| `deleteTable()`                             | Deletes the table                                        | [Rows and columns](../structure/rows-and-columns.md#deletetable)                  |
| `goToNextCell()`, `goToPreviousCell()`      | Moves the cursor to the next or previous cell            | [Rows and columns](../structure/rows-and-columns.md#gotonextcell)                 |
| `mergeCells()`                              | Merges the selected cells                                | [Select and merge cells](../structure/select-and-merge-cells.md#mergecells)       |
| `splitCell()`                               | Splits a merged cell                                     | [Select and merge cells](../structure/select-and-merge-cells.md#splitcell)        |
| `mergeOrSplit()`                            | Merges, or splits when there is nothing to merge         | [Select and merge cells](../structure/select-and-merge-cells.md#mergeorsplit)     |
| `setCellSelection()`                        | Selects cells from code                                  | [Select and merge cells](../structure/select-and-merge-cells.md#setcellselection) |
| `toggleHeaderRow()`, `toggleHeaderColumn()` | Turns the first row or column into header cells, or back | [Header cells](../structure/header-cells.md#toggleheaderrow)                      |
| `toggleHeaderCell()`                        | Turns the selected cells into header cells, or back      | [Header cells](../structure/header-cells.md#toggleheadercell)                     |
| `setCellAttribute()`                        | Sets an attribute on the selected cells                  | [Cell attributes](../appearance/cell-attributes.md#setcellattribute)              |
| `fixTables()`                               | Repairs the structure of every table                     | [Repair tables](#repair-tables)                                                   |

## Keyboard shortcuts

These shortcuts work while the cursor is in a table:

| Shortcut                  | What it does                                                           |
| ------------------------- | ---------------------------------------------------------------------- |
| Tab                       | Moves to the next cell. In the last cell, adds a row and moves into it |
| Shift-Tab                 | Moves to the previous cell                                             |
| Backspace, Delete         | Deletes the table when every cell of it is selected                    |
| Mod-Backspace, Mod-Delete | The same as Backspace and Delete                                       |

Mod is Cmd on macOS and Ctrl on other systems.

## Repair tables

A table is broken when its rows have different numbers of cells, or when a merged cell spans past the end of the table. HTML from other tools sometimes has such tables.

After each change to a table, such as typing in it, the editor repairs that table: it adds the missing cells and shortens the spans. A table loaded with `content` or `setContent()` stays as it is until a change touches it.

To repair every table right after loading content, call `fixTables()`:

```ts
editor.commands.setContent(html)
editor.commands.fixTables()
```

`html` stands for the HTML you load. `fixTables()` takes no arguments and always returns `true`.

## Markdown

With the [Markdown](/editor/markdown) extension, tables are read from and written to Markdown tables in the GitHub Flavored Markdown format. A Markdown table becomes a table whose first row holds header cells, and the alignment of a column sets the [`align`](../appearance/cell-attributes.md#align-text-in-a-cell) attribute of its cells.

Markdown tables are simpler than editor tables, so some content changes when you write a table to Markdown:

- **A cell with several paragraphs or line breaks** is written on one line, with `<br>` between the lines.
- **A merged cell** is written as one ordinary cell, because Markdown tables have no merged cells.
- **A table without a header row** gets an empty header row, because a Markdown table needs one.
- **A `|` in a cell** is escaped as `\|`.

## Source code

[packages/extension-table/](https://github.com/ueberdosis/tiptap/blob/main/packages/extension-table/)
