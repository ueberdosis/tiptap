---
description: Merge the selected cells into one cell, split a merged cell again, or do both with one button.
---

# Merge and split cells

Merge the selected cells into one cell that spans several rows or columns, and split a merged cell back into single cells.

This demo merges and splits cells:

- Merge and split cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMergeCells)

## Merge

To merge the selected cells, call `mergeCells()`. How the user selects them is on [Select cells](./select.md):

```ts
editor.chain().focus().mergeCells().run()
```

The merged cell keeps the attributes and the type of the top-left cell, and gets the content of all cells in reading order.

The command returns `false` and changes nothing when fewer than two cells are selected, or when the selection holds only a part of a merged cell. The user then has to select all of it.

## Split

To split the merged cell with the cursor, call `splitCell()`:

```ts
editor.chain().focus().splitCell().run()
```

The content stays in the top-left cell, and the new cells are empty. For a cell that is not merged, the command returns `false`.

## One button for both

To merge and split with the same button, call `mergeOrSplit()`. It merges the selected cells when it can, and otherwise splits the merged cell with the cursor:

```ts
editor.chain().focus().mergeOrSplit().run()
```

To disable a button while its command cannot run, see [Disable a button](../guides/toolbar.md#disable-a-button).
