---
description: Tables for Tiptap editors, with merged cells, resizable columns, sorting and cell styling.
---

# Tables

Tables let the user of your editor put content in rows and columns, merge cells, resize columns and style cells. [Install tables](./install.md) takes you to the first working table.

This demo has a toolbar for the main table tasks:

- Tables: [Demo](https://embed.tiptap.dev/preview/Nodes/Table)

## What you get

The Table extension comes in one package and ships no buttons or menus. The [Table node](/ui-components/node-components/table-node) UI component has menus and handles, or you can [build a toolbar](./guides/toolbar.md).

- [Add and delete rows and columns](./rows-and-columns/add-and-delete.md), and insert a table of any size.
- [Move and duplicate](./rows-and-columns/move-and-duplicate.md) rows and columns.
- [Sort](./rows-and-columns/sort.md) rows by a column.
- [Select cells](./cells/select.md) with the mouse, the keyboard or code.
- [Merge and split](./cells/merge-and-split.md) cells.
- Mark [header cells](./cells/header-cells.md) in a row or column.
- Align and color cells with [cell attributes](./cells/attributes.md), and store [your own attributes](./cells/custom-attributes.md).
- Set [padding](./cells/padding.md) and [borders](./cells/borders.md) for a table or single cells.
- Let users resize columns, and fit a table to the editor, with [widths](./size/widths.md).
- Set [row heights](./size/heights.md), and [clip content](./size/clipped-content.md) that does not fit in its row.
- [Style tables](./guides/style.md) with your CSS, also with [named table styles](./guides/advanced-styles.md).
- Put your own controls next to each table with a [custom table view](./guides/custom-view.md).
- Save and load tables as [JSON, HTML and Markdown](./guides/html-and-markdown.md).

All commands and table options are on the [Table](./api-reference/table.md) reference page, the row and cell options on [TableRow](./api-reference/table-row.md) and [TableCell](./api-reference/table-cell.md), and the keys on [Keyboard shortcuts](./api-reference/keyboard-shortcuts.md).

## A first look

Install the package, add `TableKit` to your extensions, and insert a table:

```bash
npm install @tiptap/extension-table
```

```ts
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const extensions = [StarterKit, TableKit]

// In the click handler of a button
editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run()
```

The [complete example](./install.md#complete-example) has the editor, the button and a stylesheet.

## Common tasks

Options such as `table: { resizable: true }` go into `TableKit.configure()`.

| Task                                | Use                                              | Page                                                                                   |
| ----------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Insert a table                      | `insertTable({ rows: 3, cols: 3 })`              | [Add and delete rows and columns](./rows-and-columns/add-and-delete.md#insert-a-table) |
| Add a row or column                 | `addRowAfter()`, `addColumnAfter()`              | [Add and delete rows and columns](./rows-and-columns/add-and-delete.md#add)            |
| Delete a row, a column or the table | `deleteRow()`, `deleteColumn()`, `deleteTable()` | [Add and delete rows and columns](./rows-and-columns/add-and-delete.md#delete)         |
| Move a row                          | `moveRow({ from, to })`                          | [Move and duplicate rows and columns](./rows-and-columns/move-and-duplicate.md#move)   |
| Sort the rows by a column           | `sortByColumn({ index, direction })`             | [Sort rows](./rows-and-columns/sort.md#sort-by-a-column)                               |
| Merge or split cells                | `mergeCells()`, `splitCell()`                    | [Merge and split cells](./cells/merge-and-split.md)                                    |
| Turn the header row on or off       | `toggleHeaderRow()`                              | [Header cells](./cells/header-cells.md#header-row)                                     |
| Color or align cells                | `setCellAttribute(name, value)`                  | [Cell attributes](./cells/attributes.md)                                               |
| Let users resize columns            | `table: { resizable: true }`                     | [Table and column widths](./size/widths.md#let-users-resize-columns)                   |
| Make a table as wide as the editor  | `fitTableToContainer()`                          | [Table and column widths](./size/widths.md#fit-commands)                               |
| Give a row a height                 | The row attribute `rowHeight`                    | [Row heights](./size/heights.md#set-or-remove-a-height)                                |
| Disable a button that cannot run    | `editor.can().addRowAfter()`                     | [Build a table toolbar](./guides/toolbar.md#disable-a-button)                          |

## Terms

- **Header cell.** A cell that labels a row or column, shown as `<th>`. All other cells are ordinary cells.
- **Cell selection.** A rectangle of whole cells, which the user selects by dragging across them. Table commands such as `setCellAttribute()` act on all of its cells.
- **Merged cell.** A cell that spans several rows or columns.
- **`TableKit`.** The extension that adds the table, row, cell and header cell nodes at once.
