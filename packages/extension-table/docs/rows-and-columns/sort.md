---
description: Sort the rows of a table by the text in one column, from A to Z or from Z to A.
---

# Sort rows

Sort the rows of a table by one of its columns.

To try it, click a cell in this demo and use the buttons:

- Sort rows: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSortRows)

## Sort button

To sort by the column with the cursor, read the index of the column with `selectedRect()` and pass it to `sortByColumn()`:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

function sortRows(direction: 'asc' | 'desc') {
  if (!isInTable(editor.state)) {
    return
  }

  const { left } = selectedRect(editor.state)

  editor.chain().focus().sortByColumn({ index: left, direction }).run()
}
```

Call `sortRows('asc')` from a button for A to Z, and `sortRows('desc')` from one for Z to A. Whole rows move, and the header row stays in place.

## Sort by a column

To sort by a certain column of the table with the cursor, pass its index, counted from 0:

```ts
// By the third column, from Z to A
editor.chain().focus().sortByColumn({ index: 2, direction: 'desc' }).run()
```

## Numbers and empty cells

The sort compares the text of the cells:

- **Whole numbers** sort by value, also within text, so "Item 2" comes before "Item 10".
- **Other numbers** can end up in the wrong place: negative numbers, decimals, and numbers with a separator such as 1,200.
- **Dates** sort correctly when they are written as 2026-03-07.
- **Empty cells** come last in both directions.
- **Upper and lower case** make no difference.

## The sort does nothing

`sortByColumn()` returns `false` and leaves the table as it is in these cases:

- A cell anywhere in the table spans several rows. [Split it](../cells/merge-and-split.md#split) first.
- The rows are already in this order.
- The editor is collaborative. See [Collaboration](./move-and-duplicate.md#collaboration).

When the header row moves with the others, its cells are not all [header cells](../cells/header-cells.md).

## Commands

`sortByColumn()` takes these options:

| Option      | Type              | Default                   | Description                                                                                              |
| ----------- | ----------------- | ------------------------- | -------------------------------------------------------------------------------------------------------- |
| `index`     | `number`          | Required                  | The index of the column, counted from 0                                                                  |
| `direction` | `'asc' \| 'desc'` | `'asc'`                   | A to Z, or Z to A                                                                                        |
| `pos`       | `number`          | The table with the cursor | The position of the table, or any position in it. See [Drag handle](./move-and-duplicate.md#drag-handle) |
