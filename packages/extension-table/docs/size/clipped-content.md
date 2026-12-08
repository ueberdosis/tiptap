# Content taller than its row

A cell grows with its content, so even a row with an exact height grows when its content needs more space. With `clipToRowHeight`, the cell cuts off what does not fit instead.

## Cut off content in an exact row

Turn on `clipToRowHeight` for cells and header cells:

```ts
TableKit.configure({
  tableCell: { clipToRowHeight: true },
  tableHeader: { clipToRowHeight: true },
})
```

Each cell then puts its content into a `<div data-tt-cell-content>`, which cuts off what does not fit in a row with an [exact height](./row-heights.md#set-the-height-of-a-row). Rows with another rule are not affected. The cut-off text stays in the document and in `getHTML()`, and the user can still move the cursor into it.

Some content is never cut off:

- **A cell that spans rows** with `rowspan`. Its rows grow past their exact height instead.
- **The cells of a table nested in a cell.** A nested row without its own height resets the exact height, so it does not take the height of the outer row. The outer cell still cuts off the nested table like any other content that does not fit.

The cut-off line is the row height minus the cell's top and bottom padding. The cell reads that padding from the custom property `--tt-table-cell-padding-block`, so set it next to your cell padding, such as `12px` for `padding: 6px 8px`. Without it, the padding counts as `0px`, and the content runs into the bottom padding before it is cut off. The row height also includes the cell's top and bottom borders, so set `--tt-table-cell-border-block-width` too. With `border-collapse: collapse`, a cell holds half of each border, so it is `1px` for `1px` borders. Without it, the row is taller than its height by the width of the borders. HTML saved with the option on loads the same with it off, and the other way around.

Because the wrapper puts the content one level deeper, select paragraphs as `td > [data-tt-cell-content] > p`, as [Style tables](../guides/style.md#content-in-clipped-cells) shows.

## Let users drag a row below its content

A row dragged with [row resizing](./row-heights.md#let-users-resize-rows) gets an `atLeast` height, so it stays as tall as its content. Only a row that is already exact stays exact and can be dragged smaller. To let the user drag any row smaller, turn on `rowResizeBelowContent` for the selected table, or the table around the selection:

```ts
editor.commands.setRowResizeBelowContent(true)
```

| Setting              | A row dragged below its content                                                                                                                                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `true`               | Gets an exact height, and its cells cut off what does not fit                                                                                                                                                                                              |
| `false`, the default | Stays as tall as its content, unless the row was exact before the drag. Turning it off also turns every exact row of the table into an `atLeast` row with the same value, also rows that were loaded or set with a command, so cut-off content shows again |

Each table stores its own setting, in HTML as `data-tt-row-resize-below-content`. It needs `clipToRowHeight` to cut anything off. Turning it on only affects dragging, so it matters only with `rowResizable`. Turning it off changes the exact rows of the table also without `rowResizable`. The extension brings no button for it, so call the command from your own toolbar.

## Options

Pass `clipToRowHeight` under `tableCell` and `tableHeader` in `TableKit.configure()`, or to `TableCell.configure()` and `TableHeader.configure()`.

| Option            | Type      | Default | Description                                                                                            |
| ----------------- | --------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `clipToRowHeight` | `boolean` | `false` | Wraps the content of each cell in `<div data-tt-cell-content>`, which cuts off content in an exact row |

## Commands

### setRowResizeBelowContent()

Lets the user drag the rows of the selected table, or the table around the selection, below their content, or stops it.

| Argument  | Type      | Description                                                                                                                                                                                       |
| --------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | `boolean` | `true` allows it. `false` forbids it. When the setting changes from `true` to `false`, every exact row of the table becomes an `atLeast` row with the same value, also rows that were not dragged |

Returns `false` outside a table, and when the table already has that setting. Then nothing changes, so a table that is already off keeps its exact rows, such as ones loaded with the content.
