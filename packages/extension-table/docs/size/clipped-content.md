---
description: Cut off content in table rows with an exact height, and show the user that there is more.
---

# Clipped content

Keep a table row at its exact height and cut off the content that does not fit.

Type into a cell of this demo, or delete text, to see the mark for cut-off text come and go:

- Clipped content: [Demo](https://embed.tiptap.dev/preview/Nodes/TableClippedCells)

## Cut off content

To cut off content, turn on `clipToRowHeight` for ordinary cells and header cells:

```ts
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const extensions = [
  StarterKit,
  TableKit.configure({
    tableCell: { clipToRowHeight: true },
    tableHeader: { clipToRowHeight: true },
  }),
]
```

The option only affects rows with an [exact height](./heights.md#exact-or-minimum-height). This gives one to the row with the cursor:

```ts
editor
  .chain()
  .focus()
  .updateAttributes('tableRow', { rowHeight: { rule: 'exact', value: 40 } })
  .run()
```

The height includes the padding and borders of the cells, so tell the extension in your CSS how large they are. Otherwise the row gets too tall. These values fit the [starter stylesheet](../install.md#complete-example):

```css
.tiptap td,
.tiptap th {
  --tt-table-default-cell-padding-top: 6px;
  --tt-table-default-cell-padding-bottom: 6px;
  /* Half of the top border plus half of the bottom border */
  --tt-table-cell-border-block-width: 1px;
}
```

The [complete stylesheet](../guides/style.md#complete-stylesheet) already sets the padding, so add only the border line to it.

A merged cell that spans several rows is not cut off.

## Show that there is more

A cell whose content is cut off has the attribute `data-tt-clipped` in the editor. This CSS fades out the last line of such a cell:

```css
.tiptap [data-tt-clipped]::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1.5rem;
  background: linear-gradient(to bottom, transparent, white);
  pointer-events: none;
}
```

## Let users drag a row below its content

With the table option [`rowResizable`](./heights.md#let-users-resize-rows), the user can drag rows, but a row stays as tall as its content. To let the user drag the rows of a table smaller, turn on `clipToRowHeight` as well and call this command while the cursor is in the table:

```ts
editor.chain().focus().setRowResizeBelowContent(true).run()
```

A row dragged below its content gets an exact height and cuts off the rest.

`setRowResizeBelowContent(false)` turns this off for the table. All its rows with an exact height then get a minimum height of the same size, so their content shows again.

## Style paragraphs in a cell

With `clipToRowHeight`, the content of each cell sits in an extra `<div>`, so a selector such as `td > p` no longer matches. Select that `<div>` by its attribute `data-tt-cell-content`. This rule removes the margins of paragraphs, which take up room in a low row:

```css
.tiptap [data-tt-cell-content] > p {
  margin: 0;
}
```
