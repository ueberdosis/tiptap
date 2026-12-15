---
description: A complete stylesheet for tables, and the classes and attributes the editor adds for your own CSS.
---

# Style tables

The table extensions ship no CSS, so your stylesheet decides how a table looks. This page has a complete stylesheet that also draws the padding and borders the commands set, and lists the classes and attributes the editor adds. [Advanced table styles](./advanced-styles.md) covers row heights in CSS, clipped cells and building the rules in code.

## A complete stylesheet

This stylesheet draws the borders and padding, shades header cells and selected cells, shows the resize handles and outlines the cell with the cursor.

[Install tables](../install.md#complete-example) has a shorter one for a first editor. Use this one once you set [padding](../cells/padding.md) or [borders](../cells/borders.md) with commands, because only this one reads them.

```css
.tiptap table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  margin: 0;

  /* A nested table does not inherit the padding, borders or row height of the cell it is in */
  --tt-table-style-row-exact-height: initial;
  --tt-table-cell-padding-top: initial;
  --tt-table-cell-padding-right: initial;
  --tt-table-cell-padding-bottom: initial;
  --tt-table-cell-padding-left: initial;
  --tt-table-style-cell-padding-top: initial;
  --tt-table-style-cell-padding-right: initial;
  --tt-table-style-cell-padding-bottom: initial;
  --tt-table-style-cell-padding-left: initial;
  --tt-table-border-top: initial;
  --tt-table-border-bottom: initial;
  --tt-table-border-start: initial;
  --tt-table-border-end: initial;
  --tt-table-border-inside-h: initial;
  --tt-table-border-inside-v: initial;
  --tt-table-cell-border-top: initial;
  --tt-table-cell-border-bottom: initial;
  --tt-table-cell-border-start: initial;
  --tt-table-cell-border-end: initial;
  --tt-table-style-cell-border-top: initial;
  --tt-table-style-cell-border-bottom: initial;
  --tt-table-style-cell-border-start: initial;
  --tt-table-style-cell-border-end: initial;

  /* Your defaults */
  --tt-table-default-cell-padding-top: 6px;
  --tt-table-default-cell-padding-right: 8px;
  --tt-table-default-cell-padding-bottom: 6px;
  --tt-table-default-cell-padding-left: 8px;
  --tt-table-default-cell-border-top: 1px solid #d1d5db;
  --tt-table-default-cell-border-bottom: 1px solid #d1d5db;
  --tt-table-default-cell-border-start: 1px solid #d1d5db;
  --tt-table-default-cell-border-end: 1px solid #d1d5db;
}

.tiptap td,
.tiptap th {
  box-sizing: border-box;
  min-width: 1em;
  position: relative;
  vertical-align: top;
  padding-top: var(
    --tt-table-cell-padding-top,
    var(--tt-table-style-cell-padding-top, var(--tt-table-default-cell-padding-top, 0px))
  );
  padding-right: var(
    --tt-table-cell-padding-right,
    var(--tt-table-style-cell-padding-right, var(--tt-table-default-cell-padding-right, 0px))
  );
  padding-bottom: var(
    --tt-table-cell-padding-bottom,
    var(--tt-table-style-cell-padding-bottom, var(--tt-table-default-cell-padding-bottom, 0px))
  );
  padding-left: var(
    --tt-table-cell-padding-left,
    var(--tt-table-style-cell-padding-left, var(--tt-table-default-cell-padding-left, 0px))
  );
  border-top: var(
    --tt-table-cell-border-top,
    var(
      --tt-table-border-inside-h,
      var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))
    )
  );
  border-bottom: var(
    --tt-table-cell-border-bottom,
    var(
      --tt-table-border-inside-h,
      var(--tt-table-style-cell-border-bottom, var(--tt-table-default-cell-border-bottom, none))
    )
  );
  border-inline-start: var(
    --tt-table-cell-border-start,
    var(
      --tt-table-border-inside-v,
      var(--tt-table-style-cell-border-start, var(--tt-table-default-cell-border-start, none))
    )
  );
  border-inline-end: var(
    --tt-table-cell-border-end,
    var(
      --tt-table-border-inside-v,
      var(--tt-table-style-cell-border-end, var(--tt-table-default-cell-border-end, none))
    )
  );
}

/* A side on the edge of the table takes the table's outer border */
.tiptap :is(td, th)[data-tt-cell-edge~='top'] {
  border-top: var(
    --tt-table-cell-border-top,
    var(
      --tt-table-border-top,
      var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))
    )
  );
}
.tiptap :is(td, th)[data-tt-cell-edge~='bottom'] {
  border-bottom: var(
    --tt-table-cell-border-bottom,
    var(
      --tt-table-border-bottom,
      var(--tt-table-style-cell-border-bottom, var(--tt-table-default-cell-border-bottom, none))
    )
  );
}
.tiptap :is(td, th)[data-tt-cell-edge~='start'] {
  border-inline-start: var(
    --tt-table-cell-border-start,
    var(
      --tt-table-border-start,
      var(--tt-table-style-cell-border-start, var(--tt-table-default-cell-border-start, none))
    )
  );
}
.tiptap :is(td, th)[data-tt-cell-edge~='end'] {
  border-inline-end: var(
    --tt-table-cell-border-end,
    var(
      --tt-table-border-end,
      var(--tt-table-style-cell-border-end, var(--tt-table-default-cell-border-end, none))
    )
  );
}

.tiptap th {
  background-color: #f3f4f6;
  font-weight: bold;
  text-align: left;
}

.tiptap .selectedCell::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(59, 130, 246, 0.15);
  pointer-events: none;
}

.tiptap :is(td, th)[data-tt-cursor-cell] {
  outline: 2px solid #68cef8;
  outline-offset: -2px;
}

.tiptap .column-resize-handle {
  position: absolute;
  top: 0;
  right: -2px;
  bottom: -2px;
  width: 4px;
  background-color: #3b82f6;
  pointer-events: none;
}

.tiptap .row-resize-handle {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 4px;
  background-color: #3b82f6;
  pointer-events: none;
}

.tiptap.row-resize-cursor {
  cursor: row-resize;
}

/* Last, since at a cell's corner both classes are set and the column's drag wins */
.tiptap.resize-cursor {
  cursor: col-resize;
}

.tiptap .tableWrapper {
  margin: 1.5rem 0;
  overflow-x: auto;
}
```

Every selector starts with `.tiptap`, the class of the editor element. Cells need `position: relative`, because the selection shade and the resize handles are placed inside the cell.

## Padding and borders

The extension stores padding and borders, but your stylesheet draws them. It does so through CSS custom properties in three layers, and each `var()` in the stylesheet takes the first layer that is set:

| Layer   | Who sets it                                                                                                                    | Where                                 | Properties                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------ |
| Own     | The extension, from the `padding`, `cellPadding` and `borders` attributes                                                      | Inline, on the cell and the `<table>` | `--tt-table-cell-padding-*`, `--tt-table-cell-border-*`, `--tt-table-border-*` |
| Style   | A styling system: code outside the table extension that gives tables a named look, such as the table styles of a Word document | On the cells                          | `--tt-table-style-cell-padding-*`, `--tt-table-style-cell-border-*`            |
| Default | Your stylesheet                                                                                                                | On `table`                            | `--tt-table-default-cell-padding-*`, `--tt-table-default-cell-border-*`        |

So a cell's own value wins over the table's, the table's over a style, and a style over your default. [Cell padding](../cells/padding.md#which-padding-a-cell-gets) and [Borders](../cells/borders.md#which-border-a-side-gets) list the order with an example.

Custom properties inherit, so a table inside a cell would take the padding and borders of that cell. The `initial` values on `table` stop that. A table's own values are in its inline style, so they still win over the `initial` values.

To change your defaults, change the `--tt-table-default-*` values. A styling system sets the `--tt-table-style-*` properties on each cell, with the value that cell needs at its place in the table, such as a header cell or a cell on the edge, and never on the table.

## Classes and attributes

The editor adds these classes and attributes. They are not in `getHTML()`, except the wrapper with the [`renderWrapper`](./html-and-markdown.md#the-wrapper-in-saved-html) option.

| Name                         | On                                   | When                                                                                                                                                             |
| ---------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tableWrapper`               | A `<div>` around each `<table>`      | With the default table view, see [Custom table view](./custom-view.md)                                                                                           |
| `selectedCell`               | A `<td>` or `<th>`                   | While it is part of a [cell selection](../cells/select.md)                                                                                                       |
| `column-resize-handle`       | A `<div>` in a cell                  | While the pointer is near the cell's right border, with `resizable`                                                                                              |
| `resize-cursor`              | The editor element                   | While the pointer is near a column border                                                                                                                        |
| `data-tt-cell-edge`          | A `<td>` or `<th>`                   | The sides of the cell on the edge of its table, such as `top start`                                                                                              |
| `data-tt-clipped`            | A `<td>` or `<th>`                   | When an exact row cuts off its content, see [Content taller than its row](../size/clipped-content.md)                                                            |
| `row-resize-handle`          | A `<div>` in a cell                  | While the pointer is near the bottom edge of the row, with `rowResizable`                                                                                        |
| `row-resize-cursor`          | The editor element                   | While the pointer is near the bottom edge of a row                                                                                                               |
| `data-tt-row-resize-preview` | The `<tr>` the user drags            | During the drag, set to the rule the row gets, `exact` or `atLeast`. See [Show the new height](./advanced-styles.md#show-a-rows-new-height-while-the-user-drags) |
| `data-tt-cursor-cell`        | The `<td>` or `<th>` with the cursor | With `markCursorCell`                                                                                                                                            |

To add a class of your own, set the `HTMLAttributes` option of a node, such as `TableKit.configure({ table: { HTMLAttributes: { class: 'report-table' } } })`. It goes on the `<table>` in the editor and in `getHTML()`.

## Highlight the cell with the cursor

CSS cannot see where the cursor is, so set the Table option `markCursorCell` to `true`:

```ts
TableKit.configure({
  table: { markCursorCell: true },
})
```

The cell with the cursor then gets `data-tt-cursor-cell`, which the outline rule of the complete stylesheet draws:

- **A table in a cell.** Only the innermost cell is marked. To match the outer cell too, use `:has([data-tt-cursor-cell])`.
- **Selected cells.** While the user selects cells, no cell is marked, and the selected cells have `selectedCell` instead.
- **An editor without focus.** The cell stays marked, so the user still sees it while they click a toolbar button that acts on it.

To show the highlight only while the user types in the editor, replace the cursor cell rule of the complete stylesheet with one that uses `:focus-within` on the editor element:

```css
.tiptap:focus-within :is(td, th)[data-tt-cursor-cell] {
  outline: 2px solid #68cef8;
  outline-offset: -2px;
}
```
