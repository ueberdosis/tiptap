---
description: Cut off content that does not fit in a row with an exact height, and let users drag a row below its content.
---

# Content taller than its row

A cell grows with its content, so even a row with an exact height grows when its content needs more space. With `clipToRowHeight`, the cell cuts off what does not fit instead, and marks itself so your CSS can show that there is more.

This demo cuts off content that does not fit in a row:

- Content taller than its row: [Demo](https://embed.tiptap.dev/preview/Nodes/TableClippedCells)

## Cut off content in an exact row

Turn on `clipToRowHeight` for cells and header cells:

```ts
TableKit.configure({
  tableCell: { clipToRowHeight: true },
  tableHeader: { clipToRowHeight: true },
})
```

Each cell then puts its content into a `<div data-tt-cell-content>`, which cuts off what does not fit in a row with an [exact height](./heights.md#set-the-height-of-a-row). Rows with another rule are not affected. The cut-off text stays in the document and in `getHTML()`, and the user can still move the cursor into it.

HTML saved with the option on loads the same with it off, and the other way around.

The content is then one level deeper, so a selector such as `td > p` no longer matches it. Select paragraphs as `td > [data-tt-cell-content] > p`, as [Advanced table styles](../guides/advanced-styles.md#content-in-clipped-cells) shows.

Some content is never cut off:

- **A cell that spans rows** with `rowspan`. Its rows grow past their exact height instead.
- **The cells of a table nested in a cell.** A nested row without its own height resets the exact height, so it does not take the height of the outer row. The outer cell still cuts off the nested table like any other content that does not fit.

### Set where the content is cut off

The height of a row includes the padding and the borders of its cells, so the cell subtracts both to find the line where it cuts off the content. It reads them from CSS custom properties, not from `padding` and `border`:

| What    | Where the cell reads it                                                                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Padding | The properties the [complete stylesheet](../guides/style.md#a-complete-stylesheet) sets. Without them, the padding counts as `0px`          |
| Borders | `--tt-table-cell-border-block-width`, the part of the top and bottom borders in the row height. Set it in your stylesheet, such as to `1px` |

So use the complete stylesheet with `clipToRowHeight`. With a plain `padding: 6px 8px`, such as in the starter stylesheet of the [installation](../install.md), the content runs into the bottom padding before it is cut off.

With `border-collapse: collapse`, a cell holds half of each border, so the value is `1px` for `1px` borders. Without it, the row is taller than its height by the width of the borders.

The property does not follow a border set with [`setCellBorders()`](../cells/borders.md#set-the-borders-of-a-cell) or `setTableBorders()`. When such a border is wider or narrower than the one in your stylesheet, the line is off by the difference until you update the property too.

## Let users drag a row below its content

A row dragged with [row resizing](./heights.md#let-users-resize-rows) gets an `atLeast` height, so it stays as tall as its content. Only a row that is already exact stays exact and can be dragged smaller. To let the user drag any row smaller, turn on `rowResizeBelowContent` for the selected table, or the table around the selection:

```ts
editor.commands.setRowResizeBelowContent(true)
```

| Setting              | A row dragged below its content                                        |
| -------------------- | ---------------------------------------------------------------------- |
| `true`               | Gets an exact height, and its cells cut off what does not fit          |
| `false`, the default | Stays as tall as its content, unless the row was exact before the drag |

`true` only affects dragging, so it matters only with `rowResizable`, and it needs `clipToRowHeight` to cut anything off. The extension brings no button for it, so call the command from your own toolbar. Each table stores its own setting, in HTML as `data-tt-row-resize-below-content`.

Turning the setting off changes the table right away, also without `rowResizable`. Every exact row becomes an `atLeast` row with the same value, so cut-off content shows again. That includes exact rows the user did not drag, such as rows that were loaded or set with a command.

## Show that a cell has more

A cell whose content is cut off gets `data-tt-clipped` in the editor. These rules draw a line at its bottom and show the whole cell while the pointer is over it:

```css
.tiptap :is(td, th)[data-tt-clipped] {
  box-shadow: inset 0 -2px 0 #f59e0b;
}

.tiptap :is(td, th)[data-tt-clipped]:hover > [data-tt-cell-content] {
  max-height: none !important;
}
```

The wrapper sets its `max-height` in its inline style, so the rule needs `!important` to win over it.

The editor keeps the mark up to date:

- **A row made exact by your CSS.** Its cells get the mark too, as with a [height in a stylesheet](../guides/advanced-styles.md#give-rows-a-height-in-a-stylesheet).
- **A row the user drags below its content.** The mark follows the drag, and goes away when the drag ends without a change.
- **A cell your CSS shows whole.** It keeps the mark, so the mark does not flicker. When the pointer or the focus leaves the cell, or the cursor moves, the editor measures it again. A cell whose content got shorter in the meantime then loses the mark.

The attribute is not in `getHTML()`.

## Options

Pass `clipToRowHeight` under `tableCell` and `tableHeader` in `TableKit.configure()`, or to `TableCell.configure()` and `TableHeader.configure()`.

| Option            | Type      | Default | Description                                                                                            |
| ----------------- | --------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `clipToRowHeight` | `boolean` | `false` | Wraps the content of each cell in `<div data-tt-cell-content>`, which cuts off content in an exact row |

## Commands

### setRowResizeBelowContent()

Lets the user drag the rows of the selected table, or the table around the selection, below their content, or stops it.

| Argument  | Type      | Description                                                                                        |
| --------- | --------- | -------------------------------------------------------------------------------------------------- |
| `enabled` | `boolean` | `true` allows it. `false` forbids it, and turns every exact row of the table into an `atLeast` row |

Returns `false` outside a table, and when the table already has that setting. Then nothing changes, so a table that is already off keeps its exact rows, such as ones loaded with the content.
