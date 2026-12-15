---
description: Add tables to your Tiptap editor with the Table extension, and learn what you can do with rows, columns, cells and sizes.
---

# Tables

Tables let the user of your editor put content in rows and columns, merge cells, mark header cells and resize columns and rows. Everything comes from one package, `@tiptap/extension-table`, and [Install tables](./install.md) adds it with TableKit, the extension that registers every table node at once.

This demo has buttons for inserting a table and for adding, moving, duplicating and deleting rows and columns:

- Tables: [Demo](https://embed.tiptap.dev/preview/Nodes/Table)

## What you get

The extensions bring the table and its commands, but no buttons or menus. You call the commands from your own toolbar, or use the [Table node](/ui-components/node-components/table-node) UI component, which has menus and handles.

- **Rows and columns.** [Add and delete](./rows-and-columns/add-and-delete.md) them, [move and duplicate](./rows-and-columns/move-and-duplicate.md) them, [sort rows](./rows-and-columns/sort.md) by a column.
- **Size.** Set [column widths](./size/widths.md) and [row heights](./size/heights.md), let the user drag them, [fit a table](./size/widths.md#fit-the-widths-with-a-command) to the editor or to its content, and decide what happens to [content taller than its row](./size/clipped-content.md).
- **Cells.** [Select cells](./cells/select.md), [merge and split](./cells/merge-and-split.md) them, mark [header cells](./cells/header-cells.md), and set [attributes](./cells/attributes.md) such as alignment and background color, [custom attributes](./cells/custom-attributes.md), [padding](./cells/padding.md) and [borders](./cells/borders.md).
- **Looks and output.** [Style tables](./guides/style.md) with CSS, with [advanced styles](./guides/advanced-styles.md) for row heights and clipped cells, build a [table toolbar](./guides/toolbar.md), render tables with a [custom view](./guides/custom-view.md), and read what a table stores in [Tables in JSON, HTML and Markdown](./guides/html-and-markdown.md).

## A first look

Install the package:

```bash
npm install @tiptap/extension-table
```

Add `TableKit` to the extensions of your editor, then insert a table with three rows and three columns and a header row:

```ts
import { TableKit } from '@tiptap/extension-table'

// the extensions you pass to new Editor({ extensions })
const extensions = [StarterKit, TableKit]

// in a button's click handler
editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
```

[Install tables](./install.md) has the complete example with the editor and a stylesheet, because a table has no borders until you add CSS. A table is a node like a paragraph, so `getJSON()` and `getHTML()` include it, and undo works on every change to it.

## Common tasks

Options in this table, such as `table: { resizable: true }`, go into `TableKit.configure()`. Every option and command is on the [Table](./api-reference/table.md) reference page.

| Task                                         | Use                                                                         | Page                                                                                                      |
| -------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Add tables to the editor                     | `TableKit`                                                                  | [Install tables](./install.md)                                                                            |
| Insert a table                               | `insertTable({ rows, cols, withHeaderRow })`                                | [Add and delete rows and columns](./rows-and-columns/add-and-delete.md#insert-a-table)                    |
| Add a row below the cursor                   | `addRowAfter()`                                                             | [Add and delete rows and columns](./rows-and-columns/add-and-delete.md#add-rows-and-columns)              |
| Delete the row of the cursor                 | `deleteRow()`                                                               | [Add and delete rows and columns](./rows-and-columns/add-and-delete.md#delete-rows-and-columns)           |
| Move a row                                   | `moveRow({ from, to })`                                                     | [Move and duplicate rows and columns](./rows-and-columns/move-and-duplicate.md#move-a-row-or-column)      |
| Insert a copy of a row                       | `duplicateRow({ index })`                                                   | [Move and duplicate rows and columns](./rows-and-columns/move-and-duplicate.md#duplicate-a-row-or-column) |
| Insert a copy of a column                    | `duplicateColumn({ index })`                                                | [Move and duplicate rows and columns](./rows-and-columns/move-and-duplicate.md#duplicate-a-row-or-column) |
| Sort the rows by a column                    | `sortByColumn({ index, direction })`                                        | [Sort rows](./rows-and-columns/sort.md)                                                                   |
| Make the first row a header row              | `toggleHeaderRow()`                                                         | [Header cells](./cells/header-cells.md#header-row)                                                        |
| Let users resize columns                     | `table: { resizable: true }`                                                | [Table and column widths](./size/widths.md#let-users-resize-columns)                                      |
| Insert a table as wide as the editor         | `insertTable({ width: 100 })`                                               | [Table and column widths](./size/widths.md#give-a-table-a-width-in-percent)                               |
| Make a table as wide as the editor           | `fitTableToContainer()`                                                     | [Table and column widths](./size/widths.md#fit-the-widths-with-a-command)                                 |
| Make all columns equally wide                | `distributeColumns()`                                                       | [Table and column widths](./size/widths.md#fit-the-widths-with-a-command)                                 |
| Make columns as wide as their content        | `fitTableToContents()`                                                      | [Table and column widths](./size/widths.md#fit-the-widths-with-a-command)                                 |
| Set the height of a row                      | `updateAttributes('tableRow', { rowHeight: { rule: 'exact', value: 40 } })` | [Heights](./size/heights.md#set-the-height-of-a-row)                                                      |
| Let users resize rows                        | `table: { rowResizable: true }`                                             | [Heights](./size/heights.md#let-users-resize-rows)                                                        |
| Cut off content that does not fit            | `clipToRowHeight: true` for `tableCell` and `tableHeader`                   | [Content taller than its row](./size/clipped-content.md)                                                  |
| Select a whole row                           | `selectRow({ index })`                                                      | [Select cells](./cells/select.md#select-a-row-or-column)                                                  |
| Merge the selected cells                     | `mergeCells()`                                                              | [Merge and split cells](./cells/merge-and-split.md#merge-cells)                                           |
| Set the padding of a table's cells           | `setTableCellPadding({ top: 4, bottom: 4 })`                                | [Cell padding](./cells/padding.md)                                                                        |
| Give the selected cells a bottom border      | `setCellBorders({ bottom: '2px solid #111827' })`                           | [Borders](./cells/borders.md)                                                                             |
| Highlight the cell with the cursor           | `table: { markCursorCell: true }`                                           | [Style tables](./guides/style.md#highlight-the-cell-with-the-cursor)                                      |
| Give a cell a background color               | `setCellAttributes({ backgroundColor: '#fef3c7' })`                         | [Cell attributes](./cells/attributes.md#give-a-cell-a-background-color)                                   |
| Disable a button when its command cannot run | `editor.can().addRowAfter()`                                                | [Build a table toolbar](./guides/toolbar.md)                                                              |
| Look up a keyboard shortcut                  | Tab, Shift-Tab                                                              | [Keyboard shortcuts](./api-reference/keyboard-shortcuts.md)                                               |

## The words these pages use

| Word             | Meaning                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Table, row, cell | The `table`, `tableRow` and `tableCell` nodes. A table holds rows, and a row holds cells.                               |
| Header cell      | A `tableHeader` node, rendered as `<th>`. It labels a row or a column.                                                  |
| Cell selection   | A rectangle of whole cells, which the user selects by dragging across cells. Commands such as `mergeCells()` act on it. |
| Merged cell      | A cell that spans several columns or rows, stored in its `colspan` and `rowspan`.                                       |
| TableKit         | The extension that adds the four table nodes at once.                                                                   |
