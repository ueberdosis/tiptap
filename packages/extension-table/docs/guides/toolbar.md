---
description: Build a toolbar of buttons that call table commands and are disabled where a command cannot run.
---

# Build a table toolbar

A table toolbar is a set of buttons that call table commands and follow the cursor, so a button is disabled where its command cannot run. You build it from `focus()`, `can()` and, for buttons that act on the row or column of the cursor, `selectedRect()`.

The main demo on the [overview](../README.md) has a toolbar built this way. The examples use the `editor` of the [complete example](../install.md#complete-example).

## Call a command from a button

A button calls its command in a chain that starts with `focus()`, so the cursor returns to the editor after the click. `editor.commands.addRowAfter()` runs the same command without that step.

```ts
const button = document.querySelector<HTMLButtonElement>('button.add-row-after')

if (!button) {
  throw new Error('The .add-row-after button is missing')
}

button.addEventListener('click', () => {
  editor.chain().focus().addRowAfter().run()
})
```

`.add-row-after` stands for a button in your page. A command returns `true` when it ran and `false` when it could not, and `run()` at the end of a chain returns the same.

## Disable a button

`editor.can()` runs a command without changing the document and returns `false` where the command would fail, such as outside a table. Ask it once when you set up the button, and again on every `transaction` event, which fires on each change and each move of the cursor, so the button follows the cursor in and out of a table:

```ts
const updateButton = () => {
  button.disabled = !editor.can().addRowAfter()
}

updateButton()
editor.on('transaction', updateButton)
```

`can().insertTable()` is `true` anywhere, so a button that inserts a table needs no check.

To mark a button as pressed, such as an alignment button, ask `editor.isActive('tableCell', { align: 'center' })`. To show the table buttons only while the cursor is in a table, ask `isInTable(editor.state)`, imported from `@tiptap/pm/tables`.

## Act on the row or column of the cursor

A button that moves or copies the row of the cursor needs its index. `selectedRect(editor.state)` returns the selected cells as a rectangle, where `top` is the index of the first selected row and `left` the index of the first selected column.

Import it from `@tiptap/pm/tables`, which the install already added as a peer dependency.

`selectedRect()` throws outside a table, so check `isInTable()` first.

This function moves the row of the cursor down by one:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

function moveRowDown() {
  if (!isInTable(editor.state)) {
    return false
  }

  const { top, bottom } = selectedRect(editor.state)

  return editor.chain().focus().moveRow({ from: top, to: bottom }).run()
}
```

`bottom` is the index of the row below the selection. In a cell that spans several rows, `top + 1` is a row of the same cell, so the move needs `bottom`. `bottom` comes from the cursor's cell only, so when a cell next to it spans more rows, `bottom` is a row of that cell and the move is not available. In the bottom row, `bottom` is not a row of the table, so `moveRow()` returns `false`. A button that asks `can().moveRow({ from: top, to: bottom })` is disabled there. A column works the same way with `left`, `right` and `moveColumn()`.

To copy the row of the cursor, pass the same index to [`duplicateRow({ index: top })`](../rows-and-columns/move-and-duplicate.md#duplicate-a-row-or-column).
To sort by the column of the cursor, pass `left` to [`sortByColumn({ index: left })`](../rows-and-columns/sort.md).

## Offer Delete table

`deleteRow()` and `deleteColumn()` return `false` and change nothing when the selection covers every row or every column. `can()` does not show this, because it returns `true` for them, so a Delete row button stays enabled and a click does nothing.

Compare the selection with the size of the table instead. A selection of every row leaves no row to keep, so Delete row is disabled there, and the same holds for columns. A whole selected row covers every column, so Delete column is disabled then, while Delete row still works:

```ts
function updateDeleteButtons() {
  if (!isInTable(editor.state)) {
    deleteRowButton.disabled = true
    deleteColumnButton.disabled = true
    return
  }

  const { top, bottom, left, right, map } = selectedRect(editor.state)

  deleteRowButton.disabled = bottom - top === map.height
  deleteColumnButton.disabled = right - left === map.width
}

updateDeleteButtons()
editor.on('transaction', updateDeleteButtons)
```

`deleteRowButton` and `deleteColumnButton` stand for your buttons. Where one of them is disabled, a Delete table button is what the user wants.

`deleteTable()` deletes the table the cursor is in and returns `false` outside a table. A user who selects every cell can also press Backspace or Delete, which deletes the table.

## Next steps

The buttons call the commands on these pages.

- [Add and delete rows and columns](../rows-and-columns/add-and-delete.md): the commands that change the shape of a table.
- [Move and duplicate rows and columns](../rows-and-columns/move-and-duplicate.md): move and copy rows and columns.
