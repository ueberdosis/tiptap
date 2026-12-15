---
description: Move a row or column to another place in the table, or insert a copy of it.
---

# Move and duplicate rows and columns

Commands move a row or column to another place in the table and insert a copy of a row or column. They suit a toolbar button or a drag handle, a grip the user drags to reorder rows.

This demo moves and duplicates rows and columns:

- Move and duplicate rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMoveRows)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example).

## Move a row or column

`moveRow()` moves a row and `moveColumn()` moves a column from one index to another. Indexes count from 0, starting at the top row and the left column. This moves the first row to the third place, and the third column to the first:

```ts
editor.chain().focus().moveRow({ from: 0, to: 2 }).run()
editor.chain().focus().moveColumn({ from: 2, to: 0 }).run()
```

The cells keep their content and attributes, such as alignment and column width, and a moved row keeps its own attributes. To move the row or column of the cursor, take its index from the selection, as [Build a table toolbar](../guides/toolbar.md) shows.

Header cells and merged cells change what a move does. `moveColumn()` does the same with a header column and with cells merged across columns:

| The table has                                                      | What `moveRow()` does                                                                                                                                 |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| A header row                                                       | Header cells stay in place and only their content moves. A header row moved down becomes ordinary cells, and the row that moves up becomes the header |
| A [merged cell](../cells/merge-and-split.md#merge-cells) at `from` | All rows the cell spans move as one block                                                                                                             |
| A merged cell at `to`                                              | The row lands before all rows of that cell when it moves up, and after them when it moves down, so `to` is not always the index it gets               |

### Keep the selection

After a move, the whole row or column is selected as a [cell selection](../cells/select.md), so a toolbar that reads the index from the selection can move it again. Pass `select: false` to keep what the user had selected:

| Selection                          | With `select: false`                                                                                                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A cursor, or text in one cell      | Stays at the same place in the text and moves with its cell, also in a table nested in that cell                                                                                  |
| Text across several cells          | Stays, unless it would then take in other content, such as a row that moved into it. Then it collapses to a cursor where the user ended it, so typing cannot replace that content |
| Selected cells                     | Keep their first and last cell, wherever these land                                                                                                                               |
| A selected node, such as the table | Stays on that node                                                                                                                                                                |

### A table the cursor is not in

Pass `pos` to act on a table the cursor is not in, such as from a drag handle. It is the position of the table or any position inside it. This moves the first row of the table at `tablePos` and leaves the cursor where it was:

```ts
editor.commands.moveRow({ from: 0, to: 2, pos: tablePos, select: false })
```

In a [custom table view](../guides/custom-view.md), `view.posAtDOM(this.dom, 0) - 1` returns that position. Without `select: false`, the selection moves into that table. `duplicateRow()` and `duplicateColumn()` take `pos` the same way.

When `pos` is right before a table nested in a cell, the command acts on the nested table, not on the one around it. When an earlier command in the same chain adds or removes content before the table, pass the position after that change.

### Collaboration

`moveRow()` and `moveColumn()` return `false` while the Collaboration extension is active, and so do `editor.can().moveRow({ from: 0, to: 1 })` and `editor.can().moveColumn({ from: 0, to: 1 })`, so move buttons show as disabled. In the shared document, a move would delete the row or column and insert it again. An edit someone else makes in it at the same moment would be lost.

The same applies to any other setup with the y-sync plugin of `@tiptap/y-tiptap` or `y-prosemirror`. [Sort rows](./sort.md#collaboration) has the same limit.

## Duplicate a row or column

`duplicateRow()` inserts a copy of a row right after it, and `duplicateColumn()` does the same for a column. This copies the second row and the first column:

```ts
editor.chain().focus().duplicateRow({ index: 1 }).run()
editor.chain().focus().duplicateColumn({ index: 0 }).run()
```

The copy has the content and attributes of the original, so the copy of a header row is a second header row.

The copy is selected afterwards. Pass `select: false` to keep the selection where it was. A cell selection then includes a copy that lands between its first and last cell. When whole rows are selected, it also includes a copy of the last column, and when whole columns are selected, a copy of the last row.

A merged cell can stop a copy:

| The row or column has        | `duplicateRow()`                                             | `duplicateColumn()`                                          |
| ---------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| A cell merged across rows    | Returns `false`, because the copy would cut the cell in half | Copies the cell whole, across the same rows                  |
| A cell merged across columns | Copies the cell whole, across the same columns               | Returns `false`, because the copy would cut the cell in half |

## Commands

Each command returns `true` when it ran. [When they return false](#when-they-return-false) lists the cases where it could not.

### moveRow()

Moves a row to another index and selects it. See [Move a row or column](#move-a-row-or-column).

| Argument | Type      | Default       | Description                                          |
| -------- | --------- | ------------- | ---------------------------------------------------- |
| `from`   | `number`  | Required      | The index of the row to move, counted from 0         |
| `to`     | `number`  | Required      | The index of the row to move it to                   |
| `select` | `boolean` | `true`        | Whether to select the row after the move             |
| `pos`    | `number`  | The selection | The position of the table, or any position inside it |

### moveColumn()

Moves a column to another index and selects it. Takes the arguments of `moveRow()`, with `from` and `to` as column indexes.

### duplicateRow()

Inserts a copy of a row right after it and selects the copy. See [Duplicate a row or column](#duplicate-a-row-or-column).

| Argument | Type      | Default       | Description                                          |
| -------- | --------- | ------------- | ---------------------------------------------------- |
| `index`  | `number`  | Required      | The index of the row to copy, counted from 0         |
| `select` | `boolean` | `true`        | Whether to select the copy                           |
| `pos`    | `number`  | The selection | The position of the table, or any position inside it |

### duplicateColumn()

Inserts a copy of a column right after it and selects the copy. Takes the arguments of `duplicateRow()`, with `index` as a column index.

### When they return false

| Command                               | Returns `false`                                                                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| All four                              | Outside a table, for a `pos` outside the document, and for an index the table does not have or that is not an integer                      |
| All four                              | In a table that is [broken](../guides/html-and-markdown.md#repair-a-broken-table) until the editor repairs it, or whose rows have no cells |
| `moveRow()`, `moveColumn()`           | In a [collaborative editor](#collaboration)                                                                                                |
| `moveRow()`, `moveColumn()`           | When `to` is `from`, or belongs to the same merged cell                                                                                    |
| `duplicateRow()`, `duplicateColumn()` | When a merged cell spans the row or column together with another one                                                                       |

They also return `false` when your own schema does not allow the result:

| Command                     | Example                                                                    |
| --------------------------- | -------------------------------------------------------------------------- |
| `moveRow()`, `moveColumn()` | A code block would land in a header cell that allows only paragraphs       |
| `moveRow()`, `moveColumn()` | A body cell would come first in a row that has to start with a header cell |
| `moveRow()`                 | A summary row that has to stay first would move                            |
| `duplicateRow()`            | The table allows only two rows and has both                                |
| `duplicateColumn()`         | A row allows only one cell                                                 |
