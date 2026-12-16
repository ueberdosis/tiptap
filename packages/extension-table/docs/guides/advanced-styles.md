---
description: Give table rows a height from CSS, offer named table styles, and style row resizing without injected CSS.
---

# Advanced table styles

Set row heights in your stylesheet, or offer named looks such as "Striped" that the user picks for a table. The examples build on the [complete stylesheet](./style.md#complete-stylesheet).

## Row heights

To make all rows at least 40 pixels tall, set `height`. Rows with more content still grow:

```css
.tiptap tr {
  height: 40px;
}
```

For rows of exactly 40 pixels that cut off the rest, turn on `clipToRowHeight` for both kinds of cells:

```ts
TableKit.configure({
  tableCell: { clipToRowHeight: true },
  tableHeader: { clipToRowHeight: true },
})
```

Then set the height twice, because the cells read it from the custom property:

```css
.tiptap tr {
  height: 40px;
  --tt-table-style-row-exact-height: 40px;

  /* Half of the top and half of the bottom border of 1px, which count as row height */
  --tt-table-cell-border-block-width: 1px;
}
```

Remove the [margins of paragraphs](../size/clipped-content.md#cut-off-content) too, or a row this low cuts off its first line.

A [height set on a single row](../size/heights.md#set-or-remove-a-height) wins over the heights in your stylesheet. [Clipped content](../size/clipped-content.md#show-that-there-is-more) shows how to mark cells that are cut off.

## Named table styles

To give a table a look such as "Striped", store the name of the look on the table and write CSS for it. First, extend `Table` with an attribute for the name:

```ts
import { Table, TableKit } from '@tiptap/extension-table'

const StyledTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      tableStyle: {
        default: null,
        parseHTML: element => element.getAttribute('data-table-style'),
        renderHTML: attributes =>
          attributes.tableStyle ? { 'data-table-style': attributes.tableStyle } : {},
      },
    }
  },
})

const extensions = [
  TableKit.configure({ table: false }),
  StyledTable.configure({ resizable: true }),
]
```

Add StarterKit and your other extensions to the list. Options for the table, such as `resizable`, now go to `StyledTable`.

Then write the look after the complete stylesheet. Set padding and borders through the `--tt-table-style-` properties, and everything else as usual:

```css
.tiptap table[data-table-style='striped'] > tbody > tr > :is(td, th) {
  --tt-table-style-cell-padding-top: 10px;
  --tt-table-style-cell-padding-bottom: 10px;
  --tt-table-style-cell-border-start: none;
  --tt-table-style-cell-border-end: none;
}

.tiptap table[data-table-style='striped'] > tbody > tr:nth-child(even) > td {
  background-color: #f9fafb;
}
```

Set the look from a button while the cursor is in the table, and remove it with `null`:

```ts
editor.chain().focus().updateAttributes('table', { tableStyle: 'striped' }).run()
editor.chain().focus().updateAttributes('table', { tableStyle: null }).run()
```

Padding and borders that the user sets on the table or its cells, and colors on its cells, still win over the look.

## Row height while dragging

With `rowResizable` on, the editor adds a small stylesheet to the page, so a row shows its new height while the user drags it. A Content Security Policy that forbids inline styles blocks it, and the row then only changes when the user lets go.

If your policy allows a nonce, pass it to the editor as `injectNonce`. Otherwise, turn off [`injectCSS`](/editor/api/editor#injectcss) and add these rules to your own stylesheet:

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

`injectCSS: false` also removes the base styles of the editor, so copy those too.

## Rules in code

To write rules in TypeScript, for example for a look that the user designs, import the names of the custom properties instead of typing them. This example builds a rule, which you then add to a `<style>` element of your page:

```ts
import {
  CELL_BORDER_STYLE_PROPERTIES,
  CELL_PADDING_STYLE_PROPERTIES,
} from '@tiptap/extension-table'

const look = { name: 'compact', padding: 2, line: '1px solid #e5e7eb' }

const css = `.tiptap table[data-table-style='${look.name}'] > tbody > tr > :is(td, th) {
  ${CELL_PADDING_STYLE_PROPERTIES.top}: ${look.padding}px;
  ${CELL_PADDING_STYLE_PROPERTIES.bottom}: ${look.padding}px;
  ${CELL_BORDER_STYLE_PROPERTIES.top}: ${look.line};
  ${CELL_BORDER_STYLE_PROPERTIES.bottom}: ${look.line};
}`
```

Padding constants have the keys `top`, `right`, `bottom` and `left`, and border constants have `top`, `bottom`, `start` and `end`. `TABLE_BORDER_PROPERTIES` also has `insideH` and `insideV`, for the lines between cells.

| Constant                           | Holds                                                                                                          |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `CELL_PADDING_STYLE_PROPERTIES`    | Padding of a named table style                                                                                 |
| `CELL_PADDING_DEFAULT_PROPERTIES`  | Your default padding                                                                                           |
| `CELL_PADDING_PROPERTIES`          | Padding that commands set on a table or cell                                                                   |
| `CELL_PADDING_VALUES`              | The finished value for `padding-top` and so on                                                                 |
| `CELL_BORDER_STYLE_PROPERTIES`     | Borders of a named table style                                                                                 |
| `CELL_BORDER_DEFAULT_PROPERTIES`   | Your default borders                                                                                           |
| `CELL_BORDER_PROPERTIES`           | Borders that commands set on a cell                                                                            |
| `TABLE_BORDER_PROPERTIES`          | Borders that commands set on a table                                                                           |
| `CELL_BORDER_VALUES`               | The finished value for each side, as `edge` for the edge of the table and as `inside` for a line between cells |
| `CELL_EDGE_ATTRIBUTE`              | `data-tt-cell-edge`                                                                                            |
| `ROW_STYLE_EXACT_HEIGHT_PROPERTY`  | The exact height of rows from your stylesheet                                                                  |
| `ROW_EXACT_HEIGHT_PROPERTY`        | The exact height set on a single row                                                                           |
| `CELL_BORDER_BLOCK_WIDTH_PROPERTY` | The part of the top and bottom borders that counts as row height                                               |
