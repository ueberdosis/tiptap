# Style tables

The table extensions ship no CSS, so a table has no borders, and selected cells and resize handles do not show until you style them. This page has a stylesheet to start from and the classes the editor sets.

## A starting stylesheet

This stylesheet draws borders and header cells, shows the cells the user selects, and lets a wide table scroll. Every selector starts with `.tiptap`, the class of the editor element, so it styles only tables in the editor:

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

.tiptap td > *,
.tiptap th > * {
  margin-bottom: 0;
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

.tiptap .tableWrapper {
  margin: 1.5rem 0;
  overflow-x: auto;
}
```

Cells need `position: relative`, because the selection overlay and the resize handle are placed inside the cell with `position: absolute`. `table-layout: fixed` makes the browser use the column widths the table stores, instead of sizing columns by their content. When every column has a stored width, the table sets its width as an inline style, which wins over `width: 100%`, as [How wide a column is](./column-widths.md#how-wide-a-column-is) explains.

## Resize handles

With the Table option [`resizable`](./column-widths.md#let-users-resize-columns), the editor draws a handle at the column border under the pointer. These rules show it and change the cursor while the pointer is on it:

```css
.tiptap .column-resize-handle {
  position: absolute;
  top: 0;
  right: -2px;
  bottom: -2px;
  width: 4px;
  background-color: #3b82f6;
  pointer-events: none;
}

.tiptap.resize-cursor {
  cursor: col-resize;
}
```

## Classes

The editor sets these classes on tables. Style them in your CSS:

| Class                  | Element                         | When                                                                                              |
| ---------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `tableWrapper`         | A `<div>` around each `<table>` | In the editor, unless you set your own [view](../api-reference/table.md#custom-view)              |
| `selectedCell`         | A `<td>` or `<th>`              | While the cell is part of a [cell selection](../structure/select-and-merge-cells.md#select-cells) |
| `column-resize-handle` | A `<div>` inside a cell         | While the pointer is near the cell's right border, with `resizable`                               |
| `resize-cursor`        | The editor element              | While the pointer is near a column border, with `resizable`                                       |

## Add your own classes

To add classes or other attributes of your own, set the `HTMLAttributes` option of a node. With [TableKit](../api-reference/table-kit.md#configure-the-table-nodes), pass it under the node's key, `table`, `tableRow`, `tableCell` or `tableHeader`:

```ts
TableKit.configure({
  table: { HTMLAttributes: { class: 'report-table' } },
  tableHeader: { HTMLAttributes: { class: 'report-header' } },
})
```

`HTMLAttributes` of `table` goes on the `<table>` element, in the editor and in `getHTML()`. The wrapper keeps its class `tableWrapper`, which you select in your CSS.

## The wrapper in saved HTML

In the editor, every table sits in a `<div class="tableWrapper">`, so a rule such as `overflow-x: auto` on the wrapper lets a wide table scroll. The HTML of `getHTML()` has no wrapper by default, so a page that shows the saved HTML gets tables without it. To add the wrapper there too, set the Table option `renderWrapper` to `true`:

```ts
TableKit.configure({
  table: { renderWrapper: true },
})
```

`getHTML()` then returns each table inside `<div class="tableWrapper">`, and the same CSS works in the editor and on the page that shows the HTML.
