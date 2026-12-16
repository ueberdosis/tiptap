---
description: See what users can do with tables in a Tiptap editor, and find the page, command or option for a task.
---

# Tables

Let users write in tables, resize the columns, merge cells and give them colors. To add tables to your editor, see [Install tables](./install.md).

Click a cell in this demo and use the buttons, or drag a column border:

- Tables: [Demo](https://embed.tiptap.dev/preview/Nodes/Table)

## What you get

- **Rows and columns.** Users can [add and delete](./rows-and-columns/add-and-delete.md), [move and duplicate](./rows-and-columns/move-and-duplicate.md), and [sort](./rows-and-columns/sort.md) them.
- **Size.** Set [table and column widths](./size/widths.md) and [row heights](./size/heights.md), or let users drag the borders, and [cut off content](./size/clipped-content.md) that does not fit a row.
- **Cells.** [Select](./cells/select.md) cells, [merge and split](./cells/merge-and-split.md) them, mark [header cells](./cells/header-cells.md), and set their [alignment and color](./cells/attributes.md), [padding](./cells/padding.md), [borders](./cells/borders.md) or [your own attributes](./cells/custom-attributes.md).
- **Look and controls.** [Style tables](./guides/style.md) with your CSS, offer [named table styles](./guides/advanced-styles.md), [build a toolbar](./guides/toolbar.md), or [add elements around each table](./guides/custom-view.md).
- **Saving and loading.** Store tables as [JSON or HTML, or convert them to Markdown](./guides/html-and-markdown.md).

The package has no buttons or menus. Build your own, or use the [Table node](/ui-components/node-components/table-node) UI component.

[Moving and sorting](./rows-and-columns/move-and-duplicate.md#collaboration) do not work in a collaborative editor.

## Insert a table

Install the package next to Tiptap:

```bash
npm install @tiptap/extension-table
```

With `TableKit` in the `extensions` of your editor, this call inserts a table with three rows and three columns at the cursor:

```ts
editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run()
```

The [complete example](./install.md#complete-example) has the editor, a button and the CSS.

## Common tasks

| To                                  | Use                                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| Add a row below                     | [`addRowAfter()`](./rows-and-columns/add-and-delete.md#add)                                         |
| Delete a row, a column or the table | [`deleteRow()`, `deleteColumn()`, `deleteTable()`](./rows-and-columns/add-and-delete.md#delete)     |
| Let users drag column borders       | [`table: { resizable: true }`](./size/widths.md#let-users-resize-columns) in `TableKit.configure()` |
| Make a table as wide as the editor  | [`fitTableToContainer()`](./size/widths.md#fit-and-distribute-columns)                              |
| Turn the header row on or off       | [`toggleHeaderRow()`](./cells/header-cells.md#header-row)                                           |
| Merge the selected cells            | [`mergeCells()`](./cells/merge-and-split.md#merge)                                                  |
| Give a cell a background color      | [`setCellAttribute('backgroundColor', '#fef3c7')`](./cells/attributes.md#background-color)          |
| Disable a button that cannot run    | [`editor.can()`](./guides/toolbar.md#disable-a-button)                                              |

[Table](./api-reference/table.md) lists the commands and options, and [Keyboard shortcuts](./api-reference/keyboard-shortcuts.md) what each key does.

## Terms

- **`TableKit`** is the extension that adds the four nodes of a table: `Table`, `TableRow`, `TableCell` and `TableHeader`.
- **A header cell** labels a row or column and renders as `<th>`. An ordinary cell renders as `<td>`.
- **A cell selection** is a rectangle of whole cells, which the user makes by dragging across them.
- **The starter stylesheet** is the CSS from the install page. The **complete stylesheet** also shows the padding and borders that commands set.
