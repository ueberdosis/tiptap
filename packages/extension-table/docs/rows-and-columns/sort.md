---
description: Sort the rows of a table by the text in one column, as a spreadsheet does.
---

# Sort rows

`sortByColumn()` sorts the rows of a table by the text in one column, as a spreadsheet does. Header rows stay where they are.

This demo sorts the rows by a column:

- Sort rows: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSortRows)

## Sort rows by a column

Pass the `index` of the column, counted from 0 for the first column, and a `direction`, `'asc'` for A to Z or `'desc'` for Z to A. Without `direction`, the rows sort A to Z:

```ts
editor.chain().focus().sortByColumn({ index: 0, direction: 'desc' }).run()
```

`editor` is the editor of the [complete example](../install.md#complete-example). The command sorts the table the selection is in, and whole rows move, so each row keeps its cells together.

To sort by the column of the cursor, take its index from the selection, as [Build a table toolbar](../guides/toolbar.md) shows. A button that asks `editor.can().sortByColumn({ index: 0 })` is disabled while the table is sorted A to Z already.

## How rows are compared

Rows compare by the whole text of their cell in that column, all paragraphs joined. A cell merged across columns gives the same text for each column it spans.

| The rows have     | How they sort                                                                                                                                                                                               |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Only header cells | They keep their places, also in the middle of the table, and the other rows sort around them                                                                                                                |
| Letters           | In the sort order of the browser's language, without case. Accents do not count where the language treats them as variants of a letter, so "Emile" and "émile" are the same text in English                 |
| Digits            | Digits that follow each other compare as one whole number, so "Item 2" comes before "Item 10". A point or a minus sign is not part of the number, so "1.5" comes before "1.25", and "-3" comes before "-10" |
| The same text     | They keep their order                                                                                                                                                                                       |
| An empty cell     | They go last, both A to Z and Z to A. A cell that holds only spaces counts as empty                                                                                                                         |

## What stays selected

The user's selection stays on its text where it can:

| Selection                    | After the sort                                                                                                                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A cursor, or text in one row | Moves with its row and stays on the same text                                                                                                                                       |
| Text across several rows     | Stays on the same text, unless other rows would land between its ends. Then it collapses to a cursor where the user ended it, so typing cannot replace text the user did not select |
| Selected cells               | Stay on the same rows and columns, so the selection holds the cells that moved there                                                                                                |
| Anything outside the table   | Stays, also selected cells in another table                                                                                                                                         |

A [cell selection](../cells/select.md) becomes a cursor in the cell where it started when it would otherwise grow past the selected columns. The next table command would then change cells the user did not select. This happens when a row has no cell in a selected column, or a merged cell that reaches past the selected columns, and the sort:

- Moves that row into the selected rows.
- Moves that row within the selected rows, so that the gap or the merged cell lands on a corner of the selection.

Other rows that only change places within the selected rows keep the cell selection.

## A table the cursor is not in

Pass `pos` to sort a table the cursor is not in. It is the position of the table or any position inside it:

```ts
editor.commands.sortByColumn({ index: 1, pos: tablePos })
```

In a [custom table view](../guides/custom-view.md), `view.posAtDOM(this.dom, 0) - 1` returns that position. When an earlier command in the same chain adds or removes content before the table, pass the position after that change.

## Collaboration

`sortByColumn()` returns `false` while the Collaboration extension is active, and so does `editor.can().sortByColumn({ index: 0 })`, so a sort button shows as disabled. In the shared document, a sort would rebuild the rows. An edit someone else makes in the table at the same moment could be lost, also in a row that keeps its place.

The same applies to any other setup with the y-sync plugin of `@tiptap/y-tiptap` or `y-prosemirror`. [Move and duplicate](./move-and-duplicate.md#collaboration) has the same limit for moves.

## Commands

### sortByColumn()

Sorts the rows of a table by the text in one column and returns `true`. See [Sort rows by a column](#sort-rows-by-a-column).

| Argument    | Type                | Default       | Description                                          |
| ----------- | ------------------- | ------------- | ---------------------------------------------------- |
| `index`     | `number`            | Required      | The index of the column to sort by, counted from 0   |
| `direction` | `'asc'` or `'desc'` | `'asc'`       | `'asc'` sorts A to Z, `'desc'` sorts Z to A          |
| `pos`       | `number`            | The selection | The position of the table, or any position inside it |

### When it returns false

`sortByColumn()` returns `false` and changes nothing:

- Outside a table, and for a `pos` outside the document.
- When `index` is not a column of the table.
- When a cell spans several rows, because its rows cannot move apart.
- When the rows are in that order already.
- When your own schema does not allow the new order of rows.
- In a [collaborative editor](#collaboration).
