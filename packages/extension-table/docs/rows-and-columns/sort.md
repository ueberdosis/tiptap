---
description: Sort the rows of a table by a column from a button or from code, and find out why a sort does nothing.
---

# Sort rows

Sort the rows of a table by the text in one column, from A to Z or from Z to A.

This demo sorts the rows by a column:

- Sort rows: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSortRows)

## Sort by a column

To sort by a column, call `sortByColumn()` with its index. Indexes start at 0, at the left column. The `direction` is `'asc'` for A to Z or `'desc'` for Z to A:

```ts
editor.chain().focus().sortByColumn({ index: 1, direction: 'desc' }).run()
```

Rows of only header cells keep their place.

To sort by the column with the cursor, read its index from the selection:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

if (isInTable(editor.state)) {
  const { left } = selectedRect(editor.state)

  editor.chain().focus().sortByColumn({ index: left }).run()
}
```

To disable a button when a sort would change nothing, ask `can()` with the same arguments, such as `editor.can().sortByColumn({ index: 0 })`.

## Sort order

Digits compare as whole numbers, so "Item 2" comes before "Item 10". Decimals and negative numbers do not sort by value: "1.5" comes before "1.25", and "-3" before "-10". Rows with an empty cell in the column go last in both directions.

## When nothing happens

`sortByColumn()` returns `false` and changes nothing in these cases:

- The rows are in that order already.
- A cell of the table spans several rows, because its rows cannot move apart.
- The editor uses the Collaboration extension, for [the same reason as a move](./move-and-duplicate.md#collaboration).

## Commands

`sortByColumn()` returns `true` when the order of the rows changes.

| Command          | Arguments                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sortByColumn()` | `index`, the column index (required), `direction` (default `'asc'`), `pos` (default: the table with the cursor). See [Drag handles](./move-and-duplicate.md#drag-handles) |
