---
description: Move a row or column to another place in the table, or insert a copy of it.
---

# Move and duplicate rows and columns

You can move a row or column to another place in a table, or insert a copy of it right after it. Rows and columns are counted from 0, starting at the top row and the left column.

This demo moves and duplicates rows and columns:

- Move and duplicate rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMoveRows)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example).

## Move a row or column

To move a row, call `moveRow()` with the index of the row and the index to move it to. For a column, call `moveColumn()`:

```ts
// Move the first row to the third place
editor.chain().focus().moveRow({ from: 0, to: 2 }).run()

// Move the third column to the first place
editor.chain().focus().moveColumn({ from: 2, to: 0 }).run()
```

The row or column keeps its cells, their content and attributes, and a column keeps its width. Afterwards the editor selects it where it landed, so the user can move it again. Pass `select: false` to keep the cursor in its cell instead.

In a table with a header row, the header cells stay in the first row and only their content moves. A header row moved down turns into ordinary cells, and the row that moves up becomes the header.

A merged cell moves together with all rows or columns it spans. Say `to` is part of a merged cell. Moving up or left, the moved rows or columns land before all of that cell's rows or columns. Moving down or right, they land after them.

The command returns `false` and changes nothing when `from` or `to` is not in the table. It also does so when `to` is the row or column you move.

To move the row of the cursor, as a toolbar button does, see [Act on the row or column of the cursor](../guides/toolbar.md#act-on-the-row-or-column-of-the-cursor).

## Duplicate a row or column

To copy a row, call `duplicateRow()` with its index. For a column, call `duplicateColumn()`. The copy goes right after the original, with the same content and attributes, and the editor selects it:

```ts
editor.chain().focus().duplicateRow({ index: 1 }).run()
editor.chain().focus().duplicateColumn({ index: 0 }).run()
```

Pass `select: false` to keep the selection as it was.

Both commands return `false` when the table has no such row or column. They also return `false` for a row with a cell merged across rows, or a column with a cell merged across columns. No single copy would keep the table's grid.

## Enable a button only when it works

To disable a toolbar button when its command cannot run, ask `can()`, which runs the command without changing the document:

```ts
const canMove = editor.can().moveRow({ from: 0, to: 1 })
```

[Build a table toolbar](../guides/toolbar.md) shows how to keep the answer up to date while the cursor moves.

## A table the cursor is not in

The commands act on the table the selection is in. To act on another table, such as from a drag handle, pass `pos`, the position of that table or any position inside it:

```ts
editor.commands.moveRow({ from: 0, to: 2, pos: tablePos, select: false })
```

Here `tablePos` stands for that position. Without `select: false`, the selection moves into that table.

When `pos` is right before a table nested in a cell, the command acts on the nested table. In a chain, pass the position as it is after the commands before it.

## Collaboration

In an editor with the Collaboration extension, `moveRow()` and `moveColumn()` return `false`, and so does `can()`, so a move button shows as disabled. In the shared document, a move deletes the cells and inserts them again, so an edit someone else makes in them at the same moment would be lost.

The same applies to any other setup with the y-sync plugin of `@tiptap/y-tiptap` or `y-prosemirror`. Duplicating works with collaboration, and [sorting rows](./sort.md#collaboration) has the same limit as moving.

## Commands

The commands return `true` when they ran.

| Command             | Arguments                                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `moveRow()`         | `from` and `to`, the row indexes (required), `select` (default `true`), `pos` (default: the table of the selection)    |
| `moveColumn()`      | `from` and `to`, the column indexes (required), `select` (default `true`), `pos` (default: the table of the selection) |
| `duplicateRow()`    | `index`, the row index (required), `select` (default `true`), `pos` (default: the table of the selection)              |
| `duplicateColumn()` | `index`, the column index (required), `select` (default `true`), `pos` (default: the table of the selection)           |
