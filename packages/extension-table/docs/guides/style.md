# Style tables

The table extensions ship no CSS, so your stylesheet decides how a table looks. This page has a complete stylesheet and lists the classes and attributes the editor adds.

## A complete stylesheet

This stylesheet draws the borders and padding, shades header cells and selected cells, shows the resize handles and outlines the cell with the cursor.

[Install tables](../install.md#complete-example) has a shorter one for a first editor.

```css
.tiptap table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  margin: 0;
}

.tiptap td,
.tiptap th {
  border: 1px solid #d1d5db;
  box-sizing: border-box;
  min-width: 1em;
  padding: 6px 8px;
  position: relative;
  vertical-align: top;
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

## Classes and attributes

The editor adds these classes and attributes. They are not in `getHTML()`, except the wrapper with the [`renderWrapper`](./html-and-markdown.md#the-wrapper-in-saved-html) option.

| Name                         | On                                   | When                                                                                                  |
| ---------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `tableWrapper`               | A `<div>` around each `<table>`      | With the default table view, see [Custom table view](./custom-view.md)                                       |
| `selectedCell`               | A `<td>` or `<th>`                   | While it is part of a [cell selection](../cells/select.md)                                            |
| `column-resize-handle`       | A `<div>` in a cell                  | While the pointer is near the cell's right border, with `resizable`                                   |
| `resize-cursor`              | The editor element                   | While the pointer is near a column border                                                             |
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

A row whose `rowHeight` is `null` takes its height from your CSS, for example from a table style. For a minimum height, set `height` on `tr`. For an exact height that cuts off content with [`clipToRowHeight`](../size/clipped-content.md), also set `--tt-table-style-row-exact-height`. Select the rows with `> tbody > tr`, so the rows of a table nested in a cell do not match, and reset the property on every table, so the nested table does not inherit it either:

```css
.tiptap table {
  --tt-table-style-row-exact-height: initial;
}

.tiptap table.compact > tbody > tr {
  height: 32px;
  --tt-table-style-row-exact-height: 32px;
}
```

A height the row stores wins over the stylesheet, because the row writes it as an inline style. So `{ rule: 'auto' }` is not the same as `null`: a row with `auto` stays as tall as its content, and a row with `atLeast` is never cut off, even when your stylesheet gives rows an exact height.

The row's own value is in `--tt-table-row-exact-height`, which the row always sets inline. Do not set it in a stylesheet, as the inline value wins.

## Content in clipped cells

With `clipToRowHeight` on, the content of each cell sits in a `<div data-tt-cell-content>`. A rule such as `.tiptap td > p` then no longer matches the paragraphs, so select them through the wrapper too. The wrapper also needs the top and bottom padding of the cell added together in `--tt-table-cell-padding-block`, and the part of the top and bottom borders that the row height includes in `--tt-table-cell-border-block-width`, so it cuts off the content inside them. These rules fit the `6px` top and bottom padding and the collapsed `1px` borders of the complete stylesheet, where each cell holds half of each border:

```css
.tiptap td,
.tiptap th {
  --tt-table-cell-padding-block: 12px;
  --tt-table-cell-border-block-width: 1px;
}

.tiptap :is(td, th) > [data-tt-cell-content] > p {
  margin: 0;
}
```
