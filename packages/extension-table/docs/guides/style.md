---
description: A complete stylesheet for tables, and the classes and attributes the editor adds for your own CSS.
---

# Style tables

The table extensions ship no CSS, so your stylesheet decides how a table looks. This page has a complete stylesheet that also draws the padding and borders the commands set, and lists the classes and attributes the editor adds.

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

## Build the rules in code

`@tiptap/extension-table` exports the property names and the `var()` chains, so code that builds the stylesheet, such as CSS-in-JS, uses the same strings as the extension:

| Export                                                                                                                | What it holds                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `CELL_PADDING_VALUES`                                                                                                 | The padding chain per side, `top`, `right`, `bottom`, `left`. The extension cuts off an exact row with the same value |
| `CELL_BORDER_VALUES`                                                                                                  | The border chain per side, `top`, `bottom`, `start`, `end`, each with an `edge` and an `inside` value                 |
| `CELL_PADDING_PROPERTIES`, `CELL_PADDING_STYLE_PROPERTIES`, `CELL_PADDING_DEFAULT_PROPERTIES`                         | The property names of each padding layer, per side                                                                    |
| `TABLE_BORDER_PROPERTIES`, `CELL_BORDER_PROPERTIES`, `CELL_BORDER_STYLE_PROPERTIES`, `CELL_BORDER_DEFAULT_PROPERTIES` | The property names of each border layer, per side                                                                     |
| `CELL_EDGE_ATTRIBUTE`                                                                                                 | `'data-tt-cell-edge'`                                                                                                 |

```ts
import { CELL_PADDING_VALUES } from '@tiptap/extension-table'

const cellStyle = { paddingTop: CELL_PADDING_VALUES.top, paddingLeft: CELL_PADDING_VALUES.left }
```

## Classes and attributes

The editor adds these classes and attributes. They are not in `getHTML()`, except the wrapper with the [`renderWrapper`](./html-and-markdown.md#the-wrapper-in-saved-html) option.

| Name                         | On                                   | When                                                                                                  |
| ---------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `tableWrapper`               | A `<div>` around each `<table>`      | With the default table view, see [Custom table view](./custom-view.md)                                |
| `selectedCell`               | A `<td>` or `<th>`                   | While it is part of a [cell selection](../cells/select.md)                                            |
| `column-resize-handle`       | A `<div>` in a cell                  | While the pointer is near the cell's right border, with `resizable`                                   |
| `resize-cursor`              | The editor element                   | While the pointer is near a column border                                                             |
| `data-tt-cell-edge`          | A `<td>` or `<th>`                   | The sides of the cell on the edge of its table, such as `top start`                                   |
| `data-tt-clipped`            | A `<td>` or `<th>`                   | When an exact row cuts off its content, see [Content taller than its row](../size/clipped-content.md) |
| `row-resize-handle`          | A `<div>` in a cell                  | While the pointer is near the bottom edge of the row, with `rowResizable`                             |
| `row-resize-cursor`          | The editor element                   | While the pointer is near the bottom edge of a row                                                    |
| `data-tt-row-resize-preview` | The `<tr>` the user drags            | During the drag, set to the rule the row gets, `exact` or `atLeast`                                   |
| `data-tt-cursor-cell`        | The `<td>` or `<th>` with the cursor | With `markCursorCell`                                                                                 |

To add a class of your own, set the `HTMLAttributes` option of a node, such as `TableKit.configure({ table: { HTMLAttributes: { class: 'report-table' } } })`. It goes on the `<table>` in the editor and in `getHTML()`.

## Highlight the cell with the cursor

CSS cannot see where the cursor is, so set the Table option `markCursorCell` to `true`:

```ts
TableKit.configure({
  table: { markCursorCell: true },
})
```

The cell with the cursor then gets `data-tt-cursor-cell`, which the outline rule of the complete stylesheet draws. Only the innermost cell is marked, so to match a cell that holds a table with the cursor in it, use `:has([data-tt-cursor-cell])`. While the user selects cells, no cell is marked, and the selected cells have `selectedCell` instead.

The attribute follows the selection, also while the editor does not have focus. So the cell stays marked while the user clicks a toolbar button that acts on it. To show the highlight only while the user types in the editor, use your own rule with `:focus-within` on the editor element, and leave out the cursor cell rule of the complete stylesheet, which draws the outline whether the editor has focus or not:

```css
.tiptap:focus-within :is(td, th)[data-tt-cursor-cell] {
  outline: 2px solid #68cef8;
  outline-offset: -2px;
}
```

## Show a row's new height while the user drags

While the user drags the bottom edge of a row, the extension shows the new height with a small stylesheet it adds to the page, with the editor option `injectNonce` as its Content Security Policy nonce. An editor created with `injectCSS: false` gets no such stylesheet. To keep the live height there, add these rules:

```css
.tiptap tr[data-tt-row-resize-preview] {
  height: var(--tt-table-row-resize-height) !important;
}

.tiptap tr[data-tt-row-resize-preview='exact'] {
  --tt-table-row-exact-height: var(--tt-table-row-resize-height) !important;
}

.tiptap tr[data-tt-row-resize-preview='atLeast'] {
  --tt-table-row-exact-height: none !important;
}
```

`--tt-table-row-resize-height` holds the new height on the editor element during the drag. `!important` wins over the height the row stores in its inline style, and over an exact height from your stylesheet, so a row that grows shows its content while it grows.

## Give rows a height in a stylesheet

A row whose `rowHeight` is `null` takes its height from your CSS, for example from a table style. For a minimum height, set `height` on `tr`. For an exact height that cuts off content with [`clipToRowHeight`](../size/clipped-content.md), also set `--tt-table-style-row-exact-height`. Select the rows with `> tbody > tr`, so the rows of a table nested in a cell do not match. The [complete stylesheet](#a-complete-stylesheet) resets the property on every table, so the nested table does not inherit it either:

```css
.tiptap table.compact > tbody > tr {
  height: 32px;
  --tt-table-style-row-exact-height: 32px;
}
```

A height the row stores wins over the stylesheet, because the row writes it as an inline style. So `{ rule: 'auto' }` is not the same as `null`: a row with `auto` stays as tall as its content, and a row with `atLeast` is never cut off, even when your stylesheet gives rows an exact height.

The row's own value is in `--tt-table-row-exact-height`, which the row always sets inline. Do not set it in a stylesheet, as the inline value wins.

## Content in clipped cells

With `clipToRowHeight` on, the content of each cell sits in a `<div data-tt-cell-content>`. A rule such as `.tiptap td > p` then no longer matches the paragraphs, so select them through the wrapper too. The wrapper also needs the part of the top and bottom borders that the row height includes in `--tt-table-cell-border-block-width`, so it cuts off the content inside them. These rules fit the collapsed `1px` borders of the complete stylesheet, where each cell holds half of each border:

```css
.tiptap td,
.tiptap th {
  --tt-table-cell-border-block-width: 1px;
}

.tiptap :is(td, th) > [data-tt-cell-content] > p {
  margin: 0;
}
```
