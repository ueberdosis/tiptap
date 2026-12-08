# Move rows and columns

Commands move a row or column to another place in the table. They suit a toolbar button or a drag handle, a grip the user drags to reorder rows.

- Move rows and columns: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMoveRows)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example).

## Move a row or column

`moveRow()` moves a row and `moveColumn()` moves a column. `from` is the index of the row or column to move, and `to` is the index of the row or column it moves to. Indexes count from 0, starting at the top row and the left column. This moves the first row to the third place, and the third column to the first:

```ts
editor.chain().focus().moveRow({ from: 0, to: 2 }).run()
editor.chain().focus().moveColumn({ from: 2, to: 0 }).run()
```

The cells move with their content and attributes, such as text alignment and a column's width, and a moved row keeps its own attributes.

After the move, the whole row or column is selected as a [cell selection](../cells/select.md), so a toolbar that reads the index from the selection moves it on.

Pass `select: false` to keep the selection instead. A cursor or a text selection stays in its cell, at the same place in its text, and moves with it, also inside a table nested in that cell. A cell selection keeps its first and last cell, wherever they land. A node selection stays on its node, such as a selected table, or a row selected with `setNodeSelection()` earlier in the same chain. Any other selection is mapped through the change.

Header cells stay in place but their content moves. In a table with a header row, `moveRow({ from: 0, to: 2 })` moves the header text into ordinary cells, and the content that moves up into the first row becomes header cells. A header column does the same with `moveColumn()`.

A row can belong to a [merged cell](../cells/merge-and-split.md#merge-cells) that spans several rows. Then all of these rows move as one block, and the block is selected where it lands. `moveColumn()` does the same for the columns of a merged cell.

`to` can also be a row of a merged cell. Then the moved rows land before all rows of that cell when they move up, and after them when they move down, so `to` is not always the index the row gets. Columns work the same way.

To move the row or column of the cursor, take its index from the selection. [Build a table toolbar](../guides/toolbar.md) shows how.

### Collaboration

`moveRow()` deletes the moved rows and inserts them again at their new place, and leaves the other rows untouched. `moveColumn()` does the same with the cells of the moved columns, in each row.

When two people edit the same document, an edit that someone else makes at the same moment in a row or column outside the range between the old and the new index is kept. In that range, an edit in a moved row or column, or in a row or column it passes, can be lost. For example, after `moveRow({ from: 0, to: 3 })`, an edit in rows 0 to 3 can be lost, and an edit in row 4 is kept.

An edit in a cell that changes between header cell and ordinary cell can be lost too, because header cells stay in place.

### A table the cursor is not in

The commands act on the table the selection is in. Pass `pos`, the position of another table or any position inside it, to act on that table. A drag handle needs this, because the user drags it while the cursor is elsewhere. In a [custom table view](../guides/custom-view.md), `getPos()` returns the position of the table. This moves the first row of the table at `tablePos` and leaves the cursor where it was:

```ts
editor.commands.moveRow({ from: 0, to: 2, pos: tablePos, select: false })
```

Without `select: false`, the moved row is selected, which puts the selection into that table.

A position right before a table counts as that table. So a position right before a table nested in a cell means the nested table, not the table around it.

In a chain, `pos` is read in the document as it is at that step. When an earlier command of the chain adds or removes content before the table, pass the position after that change.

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

Returns `false` outside a table, for a `pos` outside the document, and for an index the table does not have or that is not an integer. Also returns `false` for a `to` that is `from` or another row of the same merged cell. The same goes for a move that would put content into a cell type that does not allow it, such as a code block into a header cell that your schema limits to paragraphs. A move also returns `false` when it would leave a row with cells in an order your row schema does not allow, such as a body cell first in a row that has to start with a header cell. Header cells stay in place when a row or column moves, so their content changes. A table that is [broken](../guides/html-and-markdown.md#repair-a-broken-table) until the editor repairs it, or whose rows have no cells, returns `false` as well.

### moveColumn()

Moves a column to another index, with its cells, and selects it. Takes the arguments of `moveRow()`, with `from` and `to` as column indexes. Returns `false` in the same cases, for columns.
