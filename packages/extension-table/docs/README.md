# Tables

Tables let the user of your editor put content in rows and columns, merge cells, mark header cells and resize columns. Start with [Install tables](./install.md), which adds TableKit, the extension with everything a table needs.

Click into the table and use the buttons to add rows and columns, merge cells or turn on header cells. Drag across cells to select them, and drag a column border to resize the column.

- Tables: [Demo](https://embed.tiptap.dev/preview/Nodes/Table)

## What you get

TableKit covers what users expect from a table in a document:

- [Rows and columns](./structure/rows-and-columns.md): insert a table, add and delete rows and columns, and move between cells with Tab.
- [Column widths](./appearance/column-widths.md): the user drags a column border to resize the column, and the document keeps the width.
- [Select and merge cells](./structure/select-and-merge-cells.md): the user selects a block of cells and merges it into one cell, or splits a merged cell again.
- [Header cells](./structure/header-cells.md): a header row, a header column or single header cells, rendered as `<th>`.
- [Cell attributes](./appearance/cell-attributes.md): align the text in a cell, or add an attribute of your own, such as a background color.
- [Style tables](./appearance/style.md): the CSS a table needs, because the extensions ship none.

## A first look

To add tables, install `@tiptap/extension-table`:

```bash
npm install @tiptap/extension-table
```

Then add `TableKit` to the editor and insert a table. This one has three rows and three columns, and its first row holds header cells. `.editor` stands for the element your editor goes in.

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit],
})

editor.commands.insertTable({ rows: 3, cols: 3, withHeaderRow: true })
```

`editor.commands.insertTable()` runs one command. A toolbar button uses a chain instead, `editor.chain().focus().insertTable().run()`, which puts the cursor back into the editor after the click. The table has no borders until you add CSS. [Install tables](./install.md) has the complete example, with a stylesheet to start from.

## What stays the same

A table is a node in the document like a paragraph, so `getJSON()` and `getHTML()` include it, and undo and redo work on every change to it. Tables are not part of [StarterKit](/editor/extensions/functionality/starterkit), so you add TableKit next to it.

The extensions bring no buttons or menus. You call their commands from your own toolbar, or use the [Table node](/ui-components/node-components/table-node) UI component, which has menus and handles for rows and columns.

## Common tasks

| Task                                         | Use                                                                            | Page                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Add tables to the editor                     | `TableKit`                                                                     | [Install tables](./install.md)                                                      |
| Insert a table                               | `insertTable({ rows, cols, withHeaderRow })`                                   | [Rows and columns](./structure/rows-and-columns.md#insert-a-table)                  |
| Add a row below the cursor                   | `addRowAfter()`                                                                | [Rows and columns](./structure/rows-and-columns.md#add-rows-and-columns)            |
| Add a column right of the cursor             | `addColumnAfter()`                                                             | [Rows and columns](./structure/rows-and-columns.md#add-rows-and-columns)            |
| Delete the row or column of the cursor       | `deleteRow()`, `deleteColumn()`                                                | [Rows and columns](./structure/rows-and-columns.md#delete-rows-and-columns)         |
| Delete the table                             | `deleteTable()`                                                                | [Rows and columns](./structure/rows-and-columns.md#delete-a-table)                  |
| Disable a button when its command cannot run | `editor.can().addRowAfter()`                                                   | [Rows and columns](./structure/rows-and-columns.md#build-a-toolbar)                 |
| Let users resize columns                     | `TableKit.configure({ table: { resizable: true } })`                           | [Column widths](./appearance/column-widths.md#let-users-resize-columns)             |
| Merge the selected cells                     | `mergeCells()`                                                                 | [Select and merge cells](./structure/select-and-merge-cells.md#merge-cells)         |
| Split a merged cell                          | `splitCell()`                                                                  | [Select and merge cells](./structure/select-and-merge-cells.md#split-a-merged-cell) |
| Make the first row a header row              | `toggleHeaderRow()`                                                            | [Header cells](./structure/header-cells.md#header-row)                              |
| Use tables without header cells              | `TableRow.extend({ content: 'tableCell*' })`, without TableHeader              | [Header cells](./structure/header-cells.md#tables-without-header-cells)             |
| Center the text in a cell                    | `setCellAttribute('align', 'center')`                                          | [Cell attributes](./appearance/cell-attributes.md#align-text-in-a-cell)             |
| Give a cell a background color               | An extended `TableCell`, then `setCellAttribute('backgroundColor', '#fef3c7')` | [Cell attributes](./appearance/cell-attributes.md#add-your-own-attribute)           |
| Show which cells are selected                | The CSS class `selectedCell`                                                   | [Style tables](./appearance/style.md#classes)                                       |

## The extensions

A table is made of four nodes: a table holds rows, and a row holds cells and header cells. TableKit adds all four. Each has its own page with its options and attributes.

See the [API reference](./api-reference/README.md).

## The words these pages use

| Word           | Meaning                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Table          | The `table` node. It holds rows.                                                                                                     |
| Row            | A `tableRow` node. It holds cells and header cells.                                                                                  |
| Cell           | A `tableCell` node, rendered as `<td>`. It holds paragraphs and other blocks.                                                        |
| Header cell    | A `tableHeader` node, rendered as `<th>`. It labels a row or a column.                                                               |
| Cell selection | A selection of whole cells in a rectangle, which the user makes by dragging across cells. Commands such as `mergeCells()` act on it. |
| Merged cell    | A cell that spans several columns or rows. Its `colspan` and `rowspan` attributes store how many.                                    |
| `colwidth`     | A cell attribute that stores the widths of the cell's columns in pixels. Resizing a column writes it.                                |
| TableKit       | The extension that adds the four table nodes at once.                                                                                |
