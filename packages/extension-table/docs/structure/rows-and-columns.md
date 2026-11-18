# Rows and columns

The table commands insert a table, add and delete rows and columns, and delete the table again. The user moves between cells with Tab, which adds a row at the end of the table.

Put the cursor in a cell and add or delete a row or column. A button is disabled while its command cannot run, such as outside the table.

- Rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowsAndColumns)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example). They run each command in a chain, `editor.chain().focus().insertTable().run()`, which first puts the cursor back into the editor, as a toolbar button needs. `editor.commands.insertTable()` runs the same command without that step.

## Insert a table

`insertTable()` puts a new table where the selection is and moves the cursor into its first cell. Without arguments, the table has three rows and three columns, and its first row holds header cells:

```ts
editor.chain().focus().insertTable().run()
```

Pass `rows`, `cols` and `withHeaderRow` for another size, or for a table whose first row holds ordinary cells:

```ts
editor.chain().focus().insertTable({ rows: 2, cols: 4, withHeaderRow: false }).run()
```

The header row is made of [TableHeader](../api-reference/table-header.md) nodes. TableKit includes them unless you configured it with `tableHeader: false`. Only an editor set up that way must pass `withHeaderRow: false`. [Tables without header cells](./header-cells.md#tables-without-header-cells) shows that setup.

## Add rows and columns

`addRowBefore()` and `addRowAfter()` add a row above or below the row of the cursor. `addColumnBefore()` and `addColumnAfter()` add a column left or right of it:

```ts
editor.chain().focus().addRowAfter().run()
editor.chain().focus().addColumnAfter().run()
```

When the user has selected several cells, the new row goes above or below all selected rows, and the new column left or right of all selected columns. [Select and merge cells](./select-and-merge-cells.md#select-cells) says how the user selects cells.

## Delete rows and columns

`deleteRow()` and `deleteColumn()` delete the row or column of the cursor. When the user has selected several cells, they delete every row or column the selection touches:

```ts
editor.chain().focus().deleteRow().run()
editor.chain().focus().deleteColumn().run()
```

When the bottom row or the rightmost column is deleted, the cursor stays in the table.

When the selection covers every row or every column, the two commands return `false` and change nothing, so a click on Delete row does nothing. `can().deleteRow()` and `can().deleteColumn()` still return `true` in that case, so `can()` alone does not disable the button. Offer Delete table for this case instead, which `deleteTable()` does. A user who selects every cell can also press Backspace, which deletes the table.

## Delete a table

`deleteTable()` deletes the table the cursor is in:

```ts
editor.chain().focus().deleteTable().run()
```

The user can also delete a table from the keyboard: when every cell of the table is selected, Backspace or Delete deletes the table.

## Move between cells

Tab moves the cursor to the next cell and selects its content, and Shift-Tab moves to the previous cell. In the last cell, Tab adds a row and moves into its first cell, so the user can fill a table row by row without a button.

`goToNextCell()` and `goToPreviousCell()` do the same from your code, without adding a row:

```ts
editor.chain().focus().goToNextCell().run()
```

## Build a toolbar

A toolbar button calls its command in a chain that starts with `focus()`, so the cursor returns to the editor after the click. To disable a button when its command cannot run, ask `editor.can()` with the same command. `can()` runs the command without changing the document and returns `false` where the command would fail, for example outside a table:

```ts
const button = document.querySelector('.add-row-after')

button.addEventListener('click', () => {
  editor.chain().focus().addRowAfter().run()
})

editor.on('transaction', () => {
  button.disabled = !editor.can().addRowAfter()
})
```

`.add-row-after` stands for the button in your page. The `transaction` event fires on every change and every move of the cursor, so the button follows the cursor in and out of the table. `insertTable()` can always run, so `can().insertTable()` is always `true`.

## Commands

Each command returns `true` when it ran and `false` when it could not run, both from `editor.commands` and as the result of `run()` at the end of a chain.

### insertTable()

Inserts a table at the selection, replacing what is selected, and puts the cursor in its first cell.

```ts
editor.commands.insertTable({ rows: 3, cols: 3, withHeaderRow: true })
```

| Argument        | Type      | Default | Description                              |
| --------------- | --------- | ------- | ---------------------------------------- |
| `rows`          | `number`  | `3`     | The number of rows                       |
| `cols`          | `number`  | `3`     | The number of columns                    |
| `withHeaderRow` | `boolean` | `true`  | Whether the first row holds header cells |

Always returns `true`. Throws when `withHeaderRow` is `true` and the editor has no TableHeader node.

### addRowBefore()

Adds a row above the selected rows.

```ts
editor.commands.addRowBefore()
```

Takes no arguments. Returns `false` outside a table.

### addRowAfter()

Adds a row below the selected rows.

```ts
editor.commands.addRowAfter()
```

Takes no arguments. Returns `false` outside a table.

### addColumnBefore()

Adds a column left of the selected columns.

```ts
editor.commands.addColumnBefore()
```

Takes no arguments. Returns `false` outside a table.

### addColumnAfter()

Adds a column right of the selected columns.

```ts
editor.commands.addColumnAfter()
```

Takes no arguments. Returns `false` outside a table.

### deleteRow()

Deletes the rows the selection touches.

```ts
editor.commands.deleteRow()
```

Takes no arguments. Returns `false` outside a table and when the selection covers every row.

### deleteColumn()

Deletes the columns the selection touches.

```ts
editor.commands.deleteColumn()
```

Takes no arguments. Returns `false` outside a table and when the selection covers every column.

### deleteTable()

Deletes the table the cursor is in.

```ts
editor.commands.deleteTable()
```

Takes no arguments. Returns `false` outside a table.

### goToNextCell()

Moves the cursor to the next cell and selects its content.

```ts
editor.commands.goToNextCell()
```

Takes no arguments. Returns `false` outside a table and in the last cell.

### goToPreviousCell()

Moves the cursor to the previous cell and selects its content.

```ts
editor.commands.goToPreviousCell()
```

Takes no arguments. Returns `false` outside a table and in the first cell.
