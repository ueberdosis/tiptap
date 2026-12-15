---
description: Cut off content that is taller than a row with an exact height, show that there is more, and let users drag a row below its content.
---

# Content taller than its row

Cut off the content of a cell when it does not fit in a row with an exact height. Without this, the row grows with its content.

This demo cuts off content that does not fit in its row:

- Content taller than its row: [Demo](https://embed.tiptap.dev/preview/Nodes/TableClippedCells)

## Cut off content

To cut off content, turn on `clipToRowHeight` for ordinary cells and header cells:

```ts
TableKit.configure({
  tableCell: { clipToRowHeight: true },
  tableHeader: { clipToRowHeight: true },
})
```

Rows with an [exact height](./heights.md#set-or-remove-a-height) then cut off what does not fit. The text stays in the document, and in `getHTML()`. A cell that spans several rows is not cut off.

To find the line where it cuts, the cell reads its padding and borders from the [complete stylesheet](../guides/style.md#complete-stylesheet). Add the width of your borders to it:

```css
.tiptap :is(td, th) {
  --tt-table-cell-border-block-width: 1px;
}
```

## Show that there is more

The editor adds the attribute `data-tt-clipped` to a cell whose content is cut off. To show that there is more, style it:

```css
.tiptap td[data-tt-clipped],
.tiptap th[data-tt-clipped] {
  box-shadow: inset 0 -6px 6px -6px rgb(0 0 0 / 40%);
}
```

## Let users drag a row below its content

A row the user drags stays as tall as its content. To let the user drag the rows of a table smaller, call `setRowResizeBelowContent()`. Such a row gets an exact height and cuts off its content:

```ts
editor.commands.setRowResizeBelowContent(true)
```

It needs `clipToRowHeight` and [`rowResizable`](./heights.md#resize-by-dragging). The command acts on the table with the cursor, and each table saves its own setting.

> [!WARNING]
> **Turning it off changes saved heights.** With `false`, every exact row of the table gets a minimum height instead, also rows the user did not drag.

## Style the content

With `clipToRowHeight` on, the content of each cell sits in a `<div data-tt-cell-content>`. A selector such as `td > p` no longer matches, so select through the `<div>`:

```css
.tiptap :is(td, th) > [data-tt-cell-content] > p {
  margin: 0;
}
```
