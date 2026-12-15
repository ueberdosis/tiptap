---
description: Insert a table of a certain size, add and delete rows and columns, and move the cursor between cells.
---

# Add and delete rows and columns

Insert a table, add rows and columns to it, or delete them again.

This demo adds and deletes rows and columns:

- Add and delete rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowsAndColumns)

## Insert a table

To insert a table, call `insertTable()`. It replaces the selected text and puts the cursor in the first cell:

```ts
editor.chain().focus().insertTable({ rows: 4, cols: 5 }).run()
```

All arguments are optional:

| Argument        | Default | Description                                                                                                   |
| --------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `rows`          | `3`     | The number of rows                                                                                            |
| `cols`          | `3`     | The number of columns                                                                                         |
| `withHeaderRow` | `true`  | Whether the first row holds header cells                                                                      |
| `width`         | None    | The width in percent of the editor, such as `100`. See [Width in percent](../size/widths.md#width-in-percent) |

An editor without header cells needs `withHeaderRow: false` and a row of its own, see [Tables without header cells](../cells/header-cells.md#tables-without-header-cells).

## Add

To add a row, call `addRowBefore()` or `addRowAfter()`. For a column, call `addColumnBefore()` or `addColumnAfter()`. The new row or column goes next to the one with the cursor:

```ts
editor.chain().focus().addRowAfter().run()
editor.chain().focus().addColumnBefore().run()
```

With several cells selected, it goes before the first or after the last of them.

## Delete

To delete the row or column with the cursor, call `deleteRow()` or `deleteColumn()`. To delete the whole table, call `deleteTable()`. With several cells selected, the commands delete every row or column the selection touches:

```ts
editor.chain().focus().deleteRow().run()
editor.chain().focus().deleteTable().run()
```

When every row or every column is selected, `deleteRow()` or `deleteColumn()` does nothing, because a table needs at least one. Offer `deleteTable()` instead, as [Delete buttons](../guides/toolbar.md#delete-buttons) shows.

## Move between cells

The user moves to the next cell with Tab and to the previous one with Shift-Tab. Tab in the last cell adds a row. To do the same from code, call `goToNextCell()` or `goToPreviousCell()`. They add no row:

```ts
editor.chain().focus().goToNextCell().run()
```
