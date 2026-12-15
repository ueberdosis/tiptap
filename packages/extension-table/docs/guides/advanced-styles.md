---
description: Give rows a height in your stylesheet, style cells that cut off their content, and build the table rules in code.
---

# Advanced table styles

These rules go on top of the complete stylesheet of [Style tables](./style.md#a-complete-stylesheet). They give rows a height from your CSS, style cells that cut off their content, and show a row's height during a drag in an editor without injected CSS. Code that builds your stylesheet can import the same rules. Every selector starts with `.tiptap`, the class of the editor element.

## Give rows a height in a stylesheet

A row whose `rowHeight` is `null` takes its height from your CSS, for example from a class on the table or from a table style:

```css
.tiptap table.compact > tbody > tr {
  height: 32px;
  --tt-table-style-row-exact-height: 32px;
}
```

- **`height`** sets a minimum height.
- **`--tt-table-style-row-exact-height`** makes the height exact, so cells with [`clipToRowHeight`](../size/clipped-content.md) cut off content that does not fit. Set it next to `height`, to the same value.
- **`> tbody > tr`** leaves out the rows of a table nested in a cell. The [complete stylesheet](./style.md#a-complete-stylesheet) also resets the property on every table, so the nested table does not inherit it.

A height the row stores wins over the stylesheet, because the row writes it as an inline style. So `{ rule: 'auto' }` is not the same as `null`: a row with `auto` stays as tall as its content, and a row with `atLeast` is never cut off, even when your stylesheet gives rows an exact height.

Do not set `--tt-table-row-exact-height` in a stylesheet. It holds the row's own value. With `clipToRowHeight` on, every row sets it inline, so the inline value wins.

## Content in clipped cells

With `clipToRowHeight` on, the content of each cell sits in a `<div data-tt-cell-content>`. A rule such as `.tiptap td > p` then no longer matches the paragraphs, so select them through the wrapper:

```css
.tiptap td,
.tiptap th {
  --tt-table-cell-border-block-width: 1px;
}

.tiptap :is(td, th) > [data-tt-cell-content] > p {
  margin: 0;
}
```

`--tt-table-cell-border-block-width` is the part of the top and bottom borders that the row height includes, so the wrapper cuts off the content inside them. `1px` fits the collapsed `1px` borders of the complete stylesheet, where each cell holds half of each border. [Set where the content is cut off](../size/clipped-content.md#set-where-the-content-is-cut-off) explains the other cases.

## Show a row's new height while the user drags

While the user drags the bottom edge of a row, the extension shows the new height with a small stylesheet it adds to the page. It uses the editor option `injectNonce` as the nonce for your Content Security Policy.

An editor created with `injectCSS: false` gets no such stylesheet. To keep the live height there, add these rules:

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

## Build the rules in code

`@tiptap/extension-table` exports the property names and the `var()` chains, so code that builds the stylesheet, such as CSS-in-JS, uses the same strings as the extension:

| Export                                                                                                                | What it holds                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `CELL_PADDING_VALUES`                                                                                                 | The padding chain per side, `top`, `right`, `bottom`, `left`. The extension cuts off an exact row with the same value |
| `CELL_BORDER_VALUES`                                                                                                  | The border chain per side, `top`, `bottom`, `start`, `end`, each with an `edge` and an `inside` value                 |
| `CELL_PADDING_PROPERTIES`, `CELL_PADDING_STYLE_PROPERTIES`, `CELL_PADDING_DEFAULT_PROPERTIES`                         | The property names of each padding layer, per side                                                                    |
| `TABLE_BORDER_PROPERTIES`, `CELL_BORDER_PROPERTIES`, `CELL_BORDER_STYLE_PROPERTIES`, `CELL_BORDER_DEFAULT_PROPERTIES` | The property names of each border layer, per side                                                                     |
| `ROW_STYLE_EXACT_HEIGHT_PROPERTY`, `CELL_BORDER_BLOCK_WIDTH_PROPERTY`                                                 | The property names for an exact row height in your stylesheet, and for the borders of clipped cells                   |
| `CELL_EDGE_ATTRIBUTE`                                                                                                 | `'data-tt-cell-edge'`                                                                                                 |

```ts
import { CELL_PADDING_VALUES } from '@tiptap/extension-table'

const cellStyle = { paddingTop: CELL_PADDING_VALUES.top, paddingLeft: CELL_PADDING_VALUES.left }
```
