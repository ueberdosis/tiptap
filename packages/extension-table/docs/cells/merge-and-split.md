---
description: Merge selected table cells into one, and split a merged cell again.
keywords: [colspan, rowspan]
---

# Merge and split cells

Merge selected cells into one cell that spans several rows or columns, and split it again.

In this demo, drag across two or more cells to merge them, or click the Workshop cell and split it:

- Merge and split cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMergeCells)

## Merge

To merge the [selected cells](./select.md), call `mergeCells()`:

```ts
editor.chain().focus().mergeCells().run()
```

The merged cell holds the content of all the cells, one below the other. It keeps the color and other attributes of the first cell.

## Split

To split a merged cell, call `splitCell()` while the cursor is in it:

```ts
editor.chain().focus().splitCell().run()
```

The content stays in the first cell, and the other cells are empty. All of them keep the color and other attributes of the merged cell.

`splitCell()` only splits merged cells. To divide an ordinary cell in two, [add a column](../rows-and-columns/add-and-delete.md#add) next to it, then merge the new cell with its neighbor in every other row.

## One button for both

To merge and split with the same button, call `mergeOrSplit()`. It merges when several cells are selected, and otherwise splits the merged cell with the cursor:

```ts
editor.chain().focus().mergeOrSplit().run()
```

To disable a button while there is nothing to merge or split, see [Build a table toolbar](../guides/toolbar.md#disable-a-button).
