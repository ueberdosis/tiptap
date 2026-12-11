---
description: Sort the rows of a table by the text in one column, as a spreadsheet does.
---

# Sort rows

`sortByColumn()` sorts the rows of a table by the text in one column, as a spreadsheet does. Header rows stay where they are.

This demo sorts the rows by a column:

- Sort rows: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSortRows)

## Sort rows by a column

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example).

Pass the `index` of the column, counted from 0 for the first column, and a `direction`, `'asc'` for A to Z or `'desc'` for Z to A. Without `direction`, the rows sort A to Z. The call acts on the table the selection is in:

```ts
editor.chain().focus().sortByColumn({ index: 0, direction: 'desc' }).run()
```

Whole rows move, so each row keeps its cells together. The cursor or a text selection moves with its row and stays on the same text. When other rows would land between the ends of a text selection, it becomes a cursor at its head, so typing does not replace text you did not select. A cell selection stays on the same rows and columns, so after the sort it holds the cells that moved there. When a row that moves into those rows has a merged cell that reaches past the selected columns, or no cell in one of them, the selection becomes a cursor in the cell where it started. A cell selection over that row would cover cells outside the selected columns, and the next table command would change them too. Rows that only change places within the selected rows keep the cell selection, unless a row lands on a corner of the selection with no cell there or with a merged cell that reaches past the selected columns.

To sort by the column of the cursor, take its index from the selection. [Build a table toolbar](../guides/toolbar.md) shows how.

## How rows are compared

The sort key is the whole text of the cell in that column, all paragraphs joined. A cell merged across columns gives the same text for each column it spans.

- **Header rows**, whose cells are all header cells, keep their places. The other rows sort around them, so a header row at the top stays at the top, and one in the middle stays there too.
- **Digits** that follow each other compare as one whole number, so "Item 2" comes before "Item 10". A point or a minus sign is not part of that number, so "1.5" comes before "1.25", and "-3" before "-10".
- **Letters** compare in the sort order of the browser's language, without case, and without accents where the language treats them as variants of a letter. So "Emile" and "émile" count as the same text in English.
- **Rows with the same text** keep their order.
- **Rows with an empty cell** in the column go last, both A to Z and Z to A. A cell that holds only spaces counts as empty.

## When sorting does nothing

`sortByColumn()` returns `false` and changes nothing when the table has a cell that spans several rows, because the rows of that cell cannot move apart. It also returns `false` when the rows are already in that order, when your table schema does not allow the new order of rows, or when `index` is not a column of the table. In a collaborative editor it always returns `false`, see [Collaboration](#collaboration).

So a Sort A to Z button that asks `editor.can().sortByColumn({ index: 0 })` is disabled while the table is sorted A to Z.

## A table the cursor is not in

To sort a table that the selection is not in, pass `pos`, the position of the table or any position inside it:

```ts
editor.commands.sortByColumn({ index: 1, pos: tablePos })
```

`tablePos` stands for the position of the table, such as the value of `view.posAtDOM(this.dom, 0) - 1` in a [custom table view](../guides/custom-view.md).

In a chain, `pos` is read in the document as the commands before `sortByColumn()` left it. A position taken before the chain ran points somewhere else once an earlier command has inserted or deleted content in front of the table.

The selection stays where it is when it is outside the sorted table, a cell selection in another table included.

## Collaboration

`sortByColumn()` is not available while the Collaboration extension is active. It returns `false`, and so does `editor.can().sortByColumn({ index: 0 })`, so a sort button shows as disabled.

The shared document that people edit together cannot move a row. A sort would rebuild the rows there, and an edit that someone else makes in the table at the same moment could be lost, also in a row that keeps its place. The same applies to any other setup of the y-sync plugin of `@tiptap/y-tiptap` or `y-prosemirror`.

## Commands

### sortByColumn()

Sorts the rows of a table by the text in one column. See [Sort rows by a column](#sort-rows-by-a-column).

| Argument    | Type                | Default       | Description                                          |
| ----------- | ------------------- | ------------- | ---------------------------------------------------- |
| `index`     | `number`            | Required      | The index of the column to sort by, counted from 0   |
| `direction` | `'asc'` or `'desc'` | `'asc'`       | `'asc'` sorts A to Z, `'desc'` sorts Z to A          |
| `pos`       | `number`            | The selection | The position of the table, or any position inside it |

Returns `false` outside a table, for a `pos` outside the document, and when `index` is not a column of the table. Also returns `false` when the table has a cell that spans several rows, when the rows are already in that order, when your table schema does not allow the new order of rows, and in a [collaborative editor](#collaboration).
