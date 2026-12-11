---
description: Move a row or column to another place in the table, or insert a copy of it.
---

# Move and duplicate rows and columns

Commands move a row or column to another place in the table and insert a copy of a row or column. They suit a toolbar button or a drag handle, a grip the user drags to reorder rows.

This demo moves and duplicates rows and columns:

- Move and duplicate rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMoveRows)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example).

## Move a row or column

`moveRow()` moves a row and `moveColumn()` moves a column. `from` is the index of the row or column to move, and `to` is the index of the row or column it moves to. Indexes count from 0, starting at the top row and the left column. This moves the first row to the third place, and the third column to the first:

```ts
editor.chain().focus().moveRow({ from: 0, to: 2 }).run()
editor.chain().focus().moveColumn({ from: 2, to: 0 }).run()
```

The cells move with their content and attributes, such as text alignment and a column's width, and a moved row keeps its own attributes.

After the move, the whole row or column is selected as a [cell selection](../cells/select.md), so a toolbar that reads the index from the selection moves it on.

Pass `select: false` to keep the selection instead. A cursor or a text selection stays in its cell, at the same place in its text, and moves with it, also inside a table nested in that cell. If a text selection across cells would then take in other content, such as a row that moved between its ends, it collapses to its head, so typing cannot replace that content. A cell selection keeps its first and last cell, wherever they land. A node selection stays on its node, such as a selected table, or a row selected with `setNodeSelection()` earlier in the same chain. Any other selection is mapped through the change.

Header cells stay in place but their content moves. In a table with a header row, `moveRow({ from: 0, to: 2 })` moves the header text into ordinary cells, and the content that moves up into the first row becomes header cells. A header column does the same with `moveColumn()`.

A row can belong to a [merged cell](../cells/merge-and-split.md#merge-cells) that spans several rows. Then all of these rows move as one block, and the block is selected where it lands. `moveColumn()` does the same for the columns of a merged cell.

`to` can also be a row of a merged cell. Then the moved rows land before all rows of that cell when they move up, and after them when they move down, so `to` is not always the index the row gets. Columns work the same way.

To move the row or column of the cursor, take its index from the selection. [Build a table toolbar](../guides/toolbar.md) shows how.

### Collaboration

`moveRow()` and `moveColumn()` are not available while the Collaboration extension is active. They return `false`, and so do `editor.can().moveRow({ from: 0, to: 1 })` and `editor.can().moveColumn({ from: 0, to: 1 })`, so move buttons show as disabled.

The shared document that people edit together cannot move a row or a cell. A move would delete the moved rows or cells there and insert them again, and an edit that someone else makes in them at the same moment would be lost. The same applies to any other setup of the y-sync plugin of `@tiptap/y-tiptap` or `y-prosemirror`. [Sort rows](./sort.md#collaboration) has the same limit.

### A table the cursor is not in

The commands act on the table the selection is in. Pass `pos`, the position of another table or any position inside it, to act on that table. A drag handle needs this, because the user drags it while the cursor is elsewhere. In a [custom table view](../guides/custom-view.md), `view.posAtDOM(this.dom, 0) - 1` returns the position of the table. This moves the first row of the table at `tablePos` and leaves the cursor where it was:

```ts
editor.commands.moveRow({ from: 0, to: 2, pos: tablePos, select: false })
```

`duplicateRow()` and `duplicateColumn()` take `pos` the same way. Without `select: false`, the moved or copied row is selected, which puts the selection into that table.

A position right before a table counts as that table. So a position right before a table nested in a cell means the nested table, not the table around it.

In a chain, `pos` is read in the document as it is at that step. When an earlier command of the chain adds or removes content before the table, pass the position after that change.

## Duplicate a row or column

`duplicateRow()` inserts a copy of a row right after it, and `duplicateColumn()` inserts a copy of a column. `index` is the index of the row or column to copy, counted from 0. This copies the second row and the first column:

```ts
editor.chain().focus().duplicateRow({ index: 1 }).run()
editor.chain().focus().duplicateColumn({ index: 0 }).run()
```

The copy has the content and attributes of the original. Header cells stay header cells, so the copy of a header row is a second header row, and the copy of a header column a second header column. The whole copy is selected afterwards, unless you pass `select: false`, which keeps the selection where it was. With `select: false`, a cell selection keeps its corner cells, so a copy inserted between them is selected too. A selection of whole rows also grows to include a copy of the last column, and a selection of whole columns a copy of the last row.

A merged cell can stop a copy. When a cell spans rows 1 and 2, `duplicateRow()` returns `false` for both, because a copy of only one of them would cut the cell in half. `duplicateColumn()` does the same for a cell merged across columns.

A merged cell that spans the other way is copied whole. `duplicateRow()` copies a cell merged across columns into the copy of the row. `duplicateColumn()` copies a cell merged across rows into one cell that spans the same rows.

## Commands

Each command returns `true` when it ran and `false` when it could not run.

### moveRow()

Moves a row to another index, with its cells, and selects it. See [Move a row or column](#move-a-row-or-column).

| Argument | Type      | Default       | Description                                          |
| -------- | --------- | ------------- | ---------------------------------------------------- |
| `from`   | `number`  | Required      | The index of the row to move, counted from 0         |
| `to`     | `number`  | Required      | The index of the row to move it to                   |
| `select` | `boolean` | `true`        | Whether to select the row after the move             |
| `pos`    | `number`  | The selection | The position of the table, or any position inside it |

Returns `false` outside a table, for a `pos` outside the document, and for an index the table does not have or that is not an integer. Also returns `false` for a `to` that is `from` or another row of the same merged cell. The same goes for a move that would put content into a cell type that does not allow it, such as a code block into a header cell that your schema limits to paragraphs. A move also returns `false` when it would leave a row with cells in an order your row schema does not allow, such as a body cell first in a row that has to start with a header cell. `moveRow()` also returns `false` for a row order your table schema does not allow, such as a summary row that has to stay first. Header cells stay in place when a row or column moves, so their content changes. A table that is [broken](../guides/html-and-markdown.md#repair-a-broken-table) until the editor repairs it, or whose rows have no cells, returns `false` as well, and so does any move in a [collaborative editor](#collaboration).

### moveColumn()

Moves a column to another index, with its cells, and selects it. Takes the arguments of `moveRow()`, with `from` and `to` as column indexes. Returns `false` in the same cases, for columns.

### duplicateRow()

Inserts a copy of a row right after it, and selects the copy. See [Duplicate a row or column](#duplicate-a-row-or-column).

| Argument | Type      | Default       | Description                                          |
| -------- | --------- | ------------- | ---------------------------------------------------- |
| `index`  | `number`  | Required      | The index of the row to copy, counted from 0         |
| `select` | `boolean` | `true`        | Whether to select the copy                           |
| `pos`    | `number`  | The selection | The position of the table, or any position inside it |

Returns `false` outside a table, for a `pos` outside the document, for an `index` with no row, and for a row that a merged cell spans together with another row. A copy that your schema does not allow returns `false` too, such as a third row in a table that your table schema limits to two rows. A table that is [broken](../guides/html-and-markdown.md#repair-a-broken-table) until the editor repairs it, or whose rows have no cells, returns `false` as well.

### duplicateColumn()

Inserts a copy of a column right after it, and selects the copy. Takes the arguments of `duplicateRow()`, with `index` as a column index. Returns `false` in the same cases, for columns. Instead of the table schema, it checks that each row can take another cell, so a copy returns `false` in a table whose row schema limits a row to one cell.
