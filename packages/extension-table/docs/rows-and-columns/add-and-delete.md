---
description: Insert a table, add rows and columns next to the cursor, and delete rows, columns or a whole table.
---

# Add and delete rows and columns

Commands insert a table, add rows and columns next to the cursor, and delete rows, columns and whole tables. The user moves between cells with Tab, which adds a row at the end of the table.

This demo adds and deletes rows and columns:

- Add and delete rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowsAndColumns)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example). They run each command in a chain that starts with `focus()`, which puts the cursor back into the editor, as a toolbar button needs. `editor.commands.insertTable()` runs the same command without that step.

## Insert a table

`insertTable()` puts a new table where the selection is, replacing what is selected, and moves the cursor into its first cell. Without arguments, the table has three rows and three columns, and its first row holds header cells:

```ts
editor.chain().focus().insertTable().run()
```

Pass `rows`, `cols` and `withHeaderRow` for another size, or for a table whose first row holds ordinary cells:

```ts
editor.chain().focus().insertTable({ rows: 2, cols: 4, withHeaderRow: false }).run()
```

To make the table as wide as the editor, pass `width: 100`. [Table and column widths](../size/widths.md#give-a-table-a-width-in-percent) explains tables with a width in percent.

The header row is made of [TableHeader](../api-reference/table-header.md) nodes. TableKit includes them unless you configure it with `tableHeader: false`, and only an editor set up that way must pass `withHeaderRow: false`. With the default `TableRow`, `tableHeader: false` makes schema creation fail, because the row still references `tableHeader`. [Tables without header cells](../cells/header-cells.md#tables-without-header-cells) shows the full setup.

## Add rows and columns

`addRowBefore()` and `addRowAfter()` add a row above or below the row of the cursor. `addColumnBefore()` and `addColumnAfter()` add a column left or right of it:

```ts
editor.chain().focus().addRowAfter().run()
editor.chain().focus().addColumnAfter().run()
```

When the user has selected several cells, the new row goes above or below all selected rows, and the new column left or right of all selected columns. [Select cells](../cells/select.md) says how the user selects them.

## Delete rows and columns

`deleteRow()` and `deleteColumn()` delete the row or column of the cursor. When the user has selected several cells, they delete every row or column the selection touches. The cursor stays in the table, also when the bottom row or the rightmost column goes:

```ts
editor.chain().focus().deleteRow().run()
editor.chain().focus().deleteColumn().run()
```

When the selection covers every row or every column, the command returns `false` and changes nothing, so a click on a Delete row button does nothing. `can().deleteRow()` and `can().deleteColumn()` still return `true` in that case, so `can()` alone does not disable the button. Offer Delete table for it instead.

`deleteTable()` deletes the table the cursor is in:

```ts
editor.chain().focus().deleteTable().run()
```

The user can also delete a table from the keyboard. When every cell is selected as a cell selection, Backspace, Delete, Mod-Backspace and Mod-Delete remove the table. With only some cells selected, they clear the cells as usual.

## Move between cells

Tab moves the cursor to the next cell and selects its content, and Shift-Tab moves to the previous cell. In the last cell, Tab adds a row and moves into its first cell, so the user can fill a table row by row without a button. Outside a table, Tab returns `false` and the key goes on to the next handler.

`goToNextCell()` and `goToPreviousCell()` do the same from your code, without adding a row:

```ts
editor.chain().focus().goToNextCell().run()
```

## Commands

Each command returns `true` when it ran and `false` when it could not run. Commands that act on the cursor's table return `false` when the selection is outside a table.

### insertTable()

Inserts a table at the selection and puts the cursor in its first cell. Returns `true` every time. See [Insert a table](#insert-a-table).

| Argument        | Type      | Default | Description                                                                                         |
| --------------- | --------- | ------- | --------------------------------------------------------------------------------------------------- |
| `rows`          | `number`  | `3`     | The number of rows                                                                                  |
| `cols`          | `number`  | `3`     | The number of columns                                                                               |
| `withHeaderRow` | `boolean` | `true`  | Whether the first row holds header cells                                                            |
| `width`         | `number`  | None    | The width of the table in percent of its container. Without it, the table is as wide as its columns |

### addRowBefore()

Adds a row above the selected rows. Takes no arguments. Returns `false` outside a table.

### addRowAfter()

Adds a row below the selected rows. Takes no arguments. Returns `false` outside a table.

### addColumnBefore()

Adds a column left of the selected columns. Takes no arguments. Returns `false` outside a table.

### addColumnAfter()

Adds a column right of the selected columns. Takes no arguments. Returns `false` outside a table.

### deleteRow()

Deletes the rows the selection touches. Takes no arguments. Returns `false` outside a table and when the selection covers every row.

### deleteColumn()

Deletes the columns the selection touches. Takes no arguments. Returns `false` outside a table and when the selection covers every column.

### deleteTable()

Deletes the table the cursor is in. Takes no arguments. Returns `false` outside a table.

### goToNextCell()

Moves the cursor to the next cell without adding a row. Takes no arguments. Returns `false` outside a table and in the last cell.

### goToPreviousCell()

Moves the cursor to the previous cell. Takes no arguments. Returns `false` outside a table and in the first cell.
