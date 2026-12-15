---
description: Move a row or column to another place in the table, or insert a copy of it.
---

# Move and duplicate rows and columns

Move a row or column to another place in a table, or insert a copy of it right after it.

This demo moves and duplicates rows and columns:

- Move and duplicate rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMoveRows)

## Move

To move a row, call `moveRow()` with the index of the row and the index to move it to. For a column, call `moveColumn()`. Indexes start at 0, at the top row and the left column:

```ts
// Move the first row to the third place
editor.chain().focus().moveRow({ from: 0, to: 2 }).run()

// Move the third column to the first place
editor.chain().focus().moveColumn({ from: 2, to: 0 }).run()
```

The row or column keeps its cells, their content and attributes, and a column keeps its width. Afterwards the editor selects it where it landed, so the user can move it again. Pass `select: false` to keep the selection in the cells it was in.

The first row stays the header row. When you move it down, its content lands in ordinary cells, and the row that takes its place becomes the header. A header column works the same way.

The command returns `false` and changes nothing when `from` or `to` is not in the table, or when `to` belongs to the same merged cell as `from`. To move the row of the cursor, see [Act on the row or column of the cursor](../guides/toolbar.md#act-on-the-row-or-column-of-the-cursor).

## Duplicate

To copy a row, call `duplicateRow()` with its index. For a column, call `duplicateColumn()`. The copy goes right after the original, with the same content and attributes, and the editor selects it:

```ts
editor.chain().focus().duplicateRow({ index: 1 }).run()
editor.chain().focus().duplicateColumn({ index: 0 }).run()
```

Both commands return `false` when the table has no such row or column, and for a row with a cell merged across rows or a column with a cell merged across columns.

## Disable a button

To disable a toolbar button when its command cannot run, ask `can()`, which runs the command without changing the document:

```ts
const canMove = editor.can().moveRow({ from: 0, to: 1 })
```

[Build a table toolbar](../guides/toolbar.md) shows how to keep the answer up to date while the cursor moves.

## Drag handles

The commands act on the table the cursor is in. A drag handle can belong to any table, so it passes `pos`, a document position inside its table. This function moves the row of a cell, where `cell` is the `<td>` or `<th>` under the pointer and `to` is the index of the row it is dropped on:

```ts
import { cellAround, findCell } from '@tiptap/pm/tables'

function dropRow(cell: HTMLElement, to: number) {
  const pos = editor.view.posAtDOM(cell, 0)
  const $cell = cellAround(editor.state.doc.resolve(pos))

  if (!$cell) {
    return false
  }

  return editor.commands.moveRow({ from: findCell($cell).top, to, pos })
}
```

For a column, use `left` instead of `top` and call `moveColumn()`.

## Collaboration

In an editor with the Collaboration extension, `moveRow()` and `moveColumn()` return `false`, and so does `can()`, so a move button shows as disabled. A move deletes the cells and inserts them again in the shared document, so an edit someone else makes in them at the same moment would be lost. Duplicating works with collaboration, and [sorting rows](./sort.md#collaboration) has the same limit as moving.

## Commands

The commands return `true` when they ran.

| Command             | Arguments                                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `moveRow()`         | `from` and `to`, the row indexes (required), `select` (default `true`), `pos` (default: the table of the selection)    |
| `moveColumn()`      | `from` and `to`, the column indexes (required), `select` (default `true`), `pos` (default: the table of the selection) |
| `duplicateRow()`    | `index`, the row index (required), `select` (default `true`), `pos` (default: the table of the selection)              |
| `duplicateColumn()` | `index`, the column index (required), `select` (default `true`), `pos` (default: the table of the selection)           |
