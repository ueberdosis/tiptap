---
description: Copy a complete stylesheet for tables, change its defaults, style selected cells and handles, and give saved HTML the same look.
---

# Style tables

Copy a stylesheet for tables and change it to fit your app. The extension ships no CSS, so a table has no borders until you add some.

## Complete stylesheet

Use this in place of the [starter stylesheet](../install.md#complete-example). It also draws the [padding](../cells/padding.md) and [borders](../cells/borders.md) that you set with commands. `.tiptap` is the class of the editor element:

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

## Your own defaults

To change the padding and borders that tables start with, change the `--tt-table-default-*` values in the stylesheet, one per side:

```css
--tt-table-default-cell-padding-top: 10px;
--tt-table-default-cell-border-top: 1px solid #94a3b8;
```

Padding and borders set with commands win over these values.

## Classes and attributes

Your CSS can select these classes and attributes. The editor adds them while it runs, so `getHTML()` does not contain them, except the wrapper with [`renderWrapper`](./html-and-markdown.md#table-wrapper).

| Name                   | Where                 | When                                                                                 |
| ---------------------- | --------------------- | ------------------------------------------------------------------------------------ |
| `tableWrapper`         | Div around each table | Always, unless you replace the [table view](./custom-view.md)                        |
| `selectedCell`         | Cell                  | The cell is part of a [cell selection](../cells/select.md)                           |
| `column-resize-handle` | Div in a cell         | The pointer is at a column border, with `resizable`                                  |
| `resize-cursor`        | Editor                | The pointer is at a column border, with `resizable`                                  |
| `row-resize-handle`    | Div in a cell         | The pointer is at a row's bottom edge, with `rowResizable`                           |
| `row-resize-cursor`    | Editor                | The pointer is at a row's bottom edge, with `rowResizable`                           |
| `data-tt-cell-edge`    | Cell                  | The cell is on the edge of its table. Its value lists the sides, such as `top start` |
| `data-tt-cursor-cell`  | Cell                  | The cell has the cursor, with `markCursorCell`                                       |
| `data-tt-clipped`      | Cell                  | The cell's content is [cut off](../size/clipped-content.md)                          |

To add a class of your own to every table, set `HTMLAttributes`. This class is in `getHTML()` too:

```js
TableKit.configure({
  table: { HTMLAttributes: { class: 'report-table' } },
})
```

## Cell with the cursor

To outline the cell with the cursor, turn on `markCursorCell`. The complete stylesheet has the rule for it:

```js
TableKit.configure({
  table: { markCursorCell: true },
})
```

The outline stays when the editor loses focus. To show it only with focus, replace `.tiptap` with `.tiptap:focus-within` in the selector of the `[data-tt-cursor-cell]` rule.

## Saved HTML

To show saved HTML on another page, load the same stylesheet and put the HTML into an element with the class `tiptap`:

```html
<div class="tiptap">
  <!-- the HTML from getHTML() -->
</div>
```

To let wide tables scroll there too, turn on [`renderWrapper`](./html-and-markdown.md#table-wrapper).

The outer borders from [`setTableBorders()`](../cells/borders.md#whole-table) are missing there, because the rules for them select `data-tt-cell-edge`, which only the editor sets. In the stylesheet of that page, replace these selectors:

| Selector                                           | Replace with                           |
| -------------------------------------------------- | -------------------------------------- |
| `.tiptap :is(td, th)[data-tt-cell-edge~='top']`    | `.tiptap tr:first-child > :is(td, th)` |
| `.tiptap :is(td, th)[data-tt-cell-edge~='bottom']` | `.tiptap tr:last-child > :is(td, th)`  |
| `.tiptap :is(td, th)[data-tt-cell-edge~='start']`  | `.tiptap :is(td, th):first-child`      |
| `.tiptap :is(td, th)[data-tt-cell-edge~='end']`    | `.tiptap :is(td, th):last-child`       |

In a table with cells that span rows, some outer borders can still be wrong.
