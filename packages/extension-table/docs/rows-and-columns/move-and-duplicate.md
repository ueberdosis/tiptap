---
description: Move table rows and columns from a button or a drag handle, and insert copies of them.
---

# Move and duplicate rows and columns

Move a row or column to another place in its table, or insert a copy of it. Moving does not work in a [collaborative editor](#collaboration).

To try it, click a cell in this demo and use the buttons:

- Move and duplicate rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMoveRows)

## Move

To move a row or column of the table with the cursor, pass its index in `from` and its new index in `to`. The first row or column has index 0, also when it is a header:

```ts
// The fourth row becomes the second
editor.chain().focus().moveRow({ from: 3, to: 1 }).run()

// The first column becomes the third
editor.chain().focus().moveColumn({ from: 0, to: 2 }).run()
```

The moved row or column is selected afterwards. Rows that share a merged cell move together, and so do columns.

In a table with a header row, a row you move to index 0 becomes the header row, and the old one becomes an ordinary row that keeps its header cell in a header column.

## Move the row with the cursor

For a button, read the index of the row with `selectedRect()`. This function moves the row down:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

function moveRowDown() {
  if (!isInTable(editor.state)) {
    return
  }

  const { top, bottom } = selectedRect(editor.state)

  editor.chain().focus().moveRow({ from: top, to: bottom, select: false }).run()
}
```

With `select: false`, the cursor stays in its cell, so the user can click again to move the row further. When cells in several rows are selected, at most the first of these rows moves. Rows that share a merged cell move when the cursor is in that cell. To move up, pass `to: top - 1`. For a column, use `left`, `right` and `moveColumn()`.

## Duplicate

To insert a copy of a row below it, or of a column to its right, pass its index:

```ts
editor.chain().focus().duplicateRow({ index: 1 }).run()
editor.chain().focus().duplicateColumn({ index: 0 }).run()
```

The copy has the same content and attributes, and is selected afterwards. A row with a cell that spans several rows cannot be duplicated, nor a column with a cell that spans several columns.

## Drag handle

A drag handle can move a row in a table the cursor is not in. To name that table, pass `pos`, a document position: a number that says where in the document something is. Any position in the table works.

Call this function when the user drops a row, with the `<tr>` elements of the dragged row and of the row under the pointer:

```ts
function dropRow(draggedRow: HTMLTableRowElement, targetRow: HTMLTableRowElement) {
  if (draggedRow.closest('table') !== targetRow.closest('table')) {
    return
  }

  editor.commands.moveRow({
    from: draggedRow.rowIndex,
    to: targetRow.rowIndex,
    pos: editor.view.posAtDOM(draggedRow, 0),
  })
}
```

To get a `<tr>`, call `closest('tr')` on the cell under the pointer.

To drag a column, pass the cell to this function and the result, when it is not `null`, to `moveColumn()`. The cell's place in its `<tr>` is not enough, because merged cells shift it:

```ts
import { cellAround, findCell } from '@tiptap/pm/tables'

function getColumnIndex(cell: HTMLTableCellElement) {
  const $cell = cellAround(editor.state.doc.resolve(editor.view.posAtDOM(cell, 0)))

  return $cell ? findCell($cell).left : null
}
```

The [Table node](/ui-components/node-components/table-node) UI component comes with finished handles.

## Collaboration

With the Collaboration extension, `moveRow()`, `moveColumn()` and [`sortByColumn()`](./sort.md) do nothing, because a move would delete the cells and insert them again in the shared document. `can()` returns `false` too, so a [button that asks it](../guides/toolbar.md#disable-a-button) is disabled. Duplicating works.

## Command options

Besides the indexes, the commands on this page take these options:

| Option   | Type      | Default                   | Description                                            |
| -------- | --------- | ------------------------- | ------------------------------------------------------ |
| `select` | `boolean` | `true`                    | Whether to select the moved row or column, or the copy |
| `pos`    | `number`  | The table with the cursor | The position of the table, or any position in it       |
