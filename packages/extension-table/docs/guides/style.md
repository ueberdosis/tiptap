---
description: Style tables with a complete stylesheet, and find the classes and attributes that your CSS can select.
---

# Style tables

Copy the complete stylesheet into your app and change its colors and sizes. The Table extension ships no CSS, so your own decides how tables look.

## Complete stylesheet

This stylesheet replaces the [starter stylesheet](../install.md#complete-example). It also shows the [padding](../cells/padding.md) and [borders](../cells/borders.md) that commands set, and styles the handle for resizing rows and the cell with the cursor:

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

## Padding and border colors

To change the look of all tables, edit the values under `Your defaults`. This example gives cells more space and darker lines:

```css
.tiptap table {
  --tt-table-default-cell-padding-top: 10px;
  --tt-table-default-cell-padding-right: 12px;
  --tt-table-default-cell-padding-bottom: 10px;
  --tt-table-default-cell-padding-left: 12px;
  --tt-table-default-cell-border-top: 1px solid #6b7280;
  --tt-table-default-cell-border-bottom: 1px solid #6b7280;
  --tt-table-default-cell-border-start: 1px solid #6b7280;
  --tt-table-default-cell-border-end: 1px solid #6b7280;
}
```

`start` is the left side in left-to-right text, and `end` is the right side. Do not set `padding` or `border` on `td` and `th` directly, because that hides the values that commands set.

To offer several looks for the user to choose from, see [named table styles](./advanced-styles.md#named-table-styles).

## Selected cells

To change the color of the selected cells, set the `background` of `.selectedCell::after`. It lies over the cell, so keep it transparent enough to read the text:

```css
.tiptap .selectedCell::after {
  background: rgba(16, 185, 129, 0.2);
}
```

## Resize handles

The handle is the line that appears when the pointer is near a border. Change its color for columns and rows:

```css
.tiptap .column-resize-handle,
.tiptap .row-resize-handle {
  background-color: #10b981;
}
```

The handles only appear when users can resize [columns](../size/widths.md#let-users-resize-columns) or [rows](../size/heights.md#let-users-resize-rows).

## Cell with the cursor

To highlight the cell with the cursor, turn on `markCursorCell`:

```ts
TableKit.configure({ table: { markCursorCell: true } })
```

The cell then gets the attribute `data-tt-cursor-cell`, and the complete stylesheet draws a blue outline around it. Change the outline here:

```css
.tiptap :is(td, th)[data-tt-cursor-cell] {
  outline: 2px solid #10b981;
}
```

## Saved HTML on another page

To show the HTML from `getHTML()` with the same look, load the complete stylesheet on that page and put the HTML into an element with the class `tiptap`:

```html
<div class="tiptap">
  <!-- The HTML from editor.getHTML() -->
</div>
```

Turn on [`renderWrapper`](./html-and-markdown.md#let-wide-tables-scroll) in the editor, so the saved tables keep their margin and wide ones scroll.

If your users set the outer borders of a table, add these rules too, but only on that page. They are needed because the saved HTML does not mark the cells on the edge of the table:

```css
.tiptap tr:first-child > :is(td, th) {
  border-top: var(
    --tt-table-cell-border-top,
    var(
      --tt-table-border-top,
      var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))
    )
  );
}
.tiptap tr:last-child > :is(td, th) {
  border-bottom: var(
    --tt-table-cell-border-bottom,
    var(
      --tt-table-border-bottom,
      var(--tt-table-style-cell-border-bottom, var(--tt-table-default-cell-border-bottom, none))
    )
  );
}
.tiptap tr > :is(td, th):first-child {
  border-inline-start: var(
    --tt-table-cell-border-start,
    var(
      --tt-table-border-start,
      var(--tt-table-style-cell-border-start, var(--tt-table-default-cell-border-start, none))
    )
  );
}
.tiptap tr > :is(td, th):last-child {
  border-inline-end: var(
    --tt-table-cell-border-end,
    var(
      --tt-table-border-end,
      var(--tt-table-style-cell-border-end, var(--tt-table-default-cell-border-end, none))
    )
  );
}
```

In a table with cells that span rows, these rules can put an outer border in the wrong place. For an exact copy, load the document into an editor with `editable: false` instead.

## Classes and attributes

Your CSS can select these:

| Selector                                 | Element                                                                                                                              | In `getHTML()`       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| `.tableWrapper`                          | The `<div>` around each table                                                                                                        | With `renderWrapper` |
| `.selectedCell`                          | Each of the selected cells                                                                                                           | No                   |
| `.tableWrapper.ProseMirror-selectednode` | A table [selected as one block](../cells/select.md#select-a-table-as-one-block)                                                      | No                   |
| `[data-tt-cursor-cell]`                  | The cell with the cursor, with `markCursorCell` on                                                                                   | No                   |
| `[data-tt-cell-edge]`                    | A cell on the edge of the table. The value lists its outer sides, such as `top start`                                                | No                   |
| `.column-resize-handle`                  | The line on a column border the user can drag                                                                                        | No                   |
| `.column-resize-dragging`                | The cells of the column whose width the user drags                                                                                   | No                   |
| `.resize-cursor`                         | The editor, while the pointer is on a column border                                                                                  | No                   |
| `.row-resize-handle`                     | The line on a row border the user can drag                                                                                           | No                   |
| `.row-resize-cursor`                     | The editor, while the pointer is on a row border                                                                                     | No                   |
| `[data-tt-row-resize-preview]`           | The row that the user drags. See [Row height while dragging](./advanced-styles.md#row-height-while-dragging)                         | No                   |
| `[data-tt-height-rule]`                  | A row with a [height](../size/heights.md#set-or-remove-a-height). The value is `auto`, `atLeast` or `exact`                          | Yes                  |
| `[data-tt-row-resize-below-content]`     | A table whose rows the user can drag [smaller than their content](../size/clipped-content.md#let-users-drag-a-row-below-its-content) | Yes                  |
| `[data-tt-cell-content]`                 | The `<div>` around the content of a cell, with [`clipToRowHeight`](../size/clipped-content.md) on                                    | Yes                  |
| `[data-tt-clipped]`                      | A cell whose content is [cut off](../size/clipped-content.md#show-that-there-is-more)                                                | No                   |

To add a class of your own to all tables, in the editor and in `getHTML()`, set `HTMLAttributes`:

```ts
TableKit.configure({ table: { HTMLAttributes: { class: 'my-table' } } })
```
