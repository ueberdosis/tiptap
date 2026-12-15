---
description: Insert a table, add and delete its rows and columns, and move the cursor between cells.
---

# Add and delete rows and columns

Insert a table of any size, then add or delete its rows and columns from your own buttons.

To try it, click a cell in this demo and use the buttons:

- Add and delete rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowsAndColumns)

## Insert a table

To insert a table, call `insertTable()` with the number of rows and columns:

```ts
editor.chain().focus().insertTable({ rows: 4, cols: 2 }).run()
```

The table goes in at the cursor, or replaces the selected text, and the cursor moves to its first cell. You can leave out any of these options:

| Option          | Type      | Default | Description                                                                                           |
| --------------- | --------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `rows`          | `number`  | `3`     | The number of rows, with the header row                                                               |
| `cols`          | `number`  | `3`     | The number of columns                                                                                 |
| `withHeaderRow` | `boolean` | `true`  | Whether the first row holds header cells                                                              |
| `width`         | `number`  | None    | The width in percent of the editor. See [Table and column widths](../size/widths.md#width-in-percent) |

`insertTable()` creates empty cells. To insert a table with content, pass it to `insertContent()` as [JSON or HTML](../guides/html-and-markdown.md#generate-a-table-as-json).

## Add

Each of these commands adds one row or column next to the cell with the cursor:

```ts
editor.chain().focus().addRowBefore().run() // above
editor.chain().focus().addRowAfter().run() // below
editor.chain().focus().addColumnBefore().run() // to the left
editor.chain().focus().addColumnAfter().run() // to the right
```

When several cells are selected, the new row or column goes next to all of them. The cursor stays in its cell.

## Delete

These commands delete the row with the cursor, its column, or the whole table:

```ts
editor.chain().focus().deleteRow().run()
editor.chain().focus().deleteColumn().run()
editor.chain().focus().deleteTable().run()
```

When several cells are selected, `deleteRow()` and `deleteColumn()` delete all rows or columns they are in.

When these are all rows or columns of the table, the two commands do nothing. [Build a table toolbar](../guides/toolbar.md#delete-rows-and-columns) shows how to disable the button then.

## Move between cells

The user moves between cells with [Tab and Shift-Tab](../api-reference/keyboard-shortcuts.md). To do the same from a button, call:

```ts
editor.chain().focus().goToNextCell().run()
editor.chain().focus().goToPreviousCell().run()
```

Both select the content of the cell they move to. In the last cell, `goToNextCell()` does nothing. To add a row there, as Tab does, check what it returns:

```ts
if (!editor.chain().focus().goToNextCell().run()) {
  editor.chain().focus().addRowAfter().goToNextCell().run()
}
```
