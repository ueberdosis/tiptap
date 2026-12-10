---
description: Merge selected cells into one cell that spans several columns or rows, and split a merged cell back.
---

# Merge and split cells

A merge turns the selected cells into one cell that spans several columns or rows. A split turns a merged cell back into single cells.

This demo merges and splits cells:

- Merge and split cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMergeCells)

## Merge cells

`mergeCells()` merges the [selected cells](./select.md) into one cell. The merged cell is the top-left cell of the selection, and it gets the content of the other cells after its own, leaving out empty cells. Afterward the merged cell is selected.

```ts
editor.chain().focus().mergeCells().run()
```

The `colspan` attribute of the merged cell stores how many columns it spans, and `rowspan` how many rows.

`mergeCells()` returns `false` and changes nothing when the selection is not a cell selection of two or more cells. It also returns `false` when the selection covers only part of a merged cell, such as one of the two columns it spans, because the result would not be a rectangle. The user then selects a larger rectangle that holds the whole merged cell.

## Split a merged cell

`splitCell()` splits the merged cell the cursor is in into single cells, one per column and row it spanned. The content stays in the top-left cell and the new cells are empty. A new cell has the type of the cell that was split, so a header cell stays a header cell.

```ts
editor.chain().focus().splitCell().run()
```

`splitCell()` returns `false` when the cell is not merged, because an ordinary cell has nothing to split. It also returns `false` when more than one cell is selected.

## Merge or split with one button

`mergeOrSplit()` merges when it can and splits otherwise, for a toolbar with a single button for both:

```ts
editor.chain().focus().mergeOrSplit().run()
```

To disable a button while its command cannot run, ask `editor.can()`, such as `editor.can().mergeCells()`. [Build a table toolbar](../guides/toolbar.md) shows more. [Install tables](../install.md#complete-example) has the complete example with the editor.

## Commands

Each command returns `true` when it ran and `false` when it could not run.

### mergeCells()

Merges the selected cells into one cell. Takes no arguments. Returns `false` when the selection is not a cell selection of two or more cells, or when it cuts through a merged cell.

### splitCell()

Splits a merged cell into single cells. Takes no arguments. Returns `false` when the cell is not merged, and when more than one cell is selected.

### mergeOrSplit()

Merges the selected cells, or splits the merged cell when there is nothing to merge. Takes no arguments. Returns `false` when neither a merge nor a split is possible.
