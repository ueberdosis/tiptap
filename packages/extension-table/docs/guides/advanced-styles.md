---
description: Give rows a height from your stylesheet, define named looks for tables, keep the live row height under a strict CSP and write the rules in code.
---

# Advanced table styles

Give rows a height from your stylesheet, define named looks for tables, or build the rules in code. All of it needs the [complete stylesheet](./style.md#complete-stylesheet).

## Row heights

To give every row a minimum height, set `height` on `tr`. To make it exact and cut off content that does not fit, also set `--tt-table-style-row-exact-height` to the same value and turn on [`clipToRowHeight`](../size/clipped-content.md) on the cells:

```css
.tiptap tr {
  height: 40px;
  --tt-table-style-row-exact-height: 40px;
}
```

A height stored on a row, by a command or a drag, wins over the stylesheet. So does `{ rule: 'auto' }`, which keeps the row as tall as its content. To let the stylesheet decide again, set [`rowHeight`](../size/heights.md#set-or-remove-a-height) to `null`.

## Table styles

A named look, such as "Ledger", changes the padding and borders of the tables that use it. It sits between the values the user set and your defaults, so each side of a cell takes the first of these that is set:

1. The value set with a command, on the cell or on the table.
2. The `--tt-table-style-*` property of the look.
3. The `--tt-table-default-*` property of [your defaults](./style.md#your-own-defaults).

To name a table, add an attribute to `Table` that renders as `data-table-style`, and register this table in place of the one in `TableKit`:

```ts
import { Table, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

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

const extensions = [StarterKit, TableKit.configure({ table: false }), StyledTable]
```

To apply the look to the table with the cursor, set the attribute:

```ts
editor.chain().focus().updateAttributes('table', { tableStyle: 'ledger' }).run()
```

The look is a rule that sets the style properties. This one has little padding and no vertical borders:

```css
.tiptap table[data-table-style='ledger'] {
  --tt-table-style-cell-padding-top: 2px;
  --tt-table-style-cell-padding-bottom: 2px;
  --tt-table-style-cell-border-start: none;
  --tt-table-style-cell-border-end: none;
}
```

## Live row height without injected CSS

To show the new height while the user drags a row, the editor adds a small stylesheet to the page. If your Content Security Policy blocks it, pass your nonce as the editor option `injectNonce`.

An editor with `injectCSS: false` adds no stylesheet, so a row changes only when the user lets go. To show the height live there too, add these rules to your own:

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

## Rules in code

To build the stylesheet in code, such as with CSS-in-JS, import the property names and values:

| Export                                                                                             | Holds                                                                                                        |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `CELL_PADDING_VALUES`                                                                              | The `var()` chain of the padding, for each side                                                              |
| `CELL_BORDER_VALUES`                                                                               | The `var()` chains of the border, for each side: `edge` on the edge of the table, `inside` between two cells |
| `CELL_PADDING_PROPERTIES`, `CELL_BORDER_PROPERTIES`, `TABLE_BORDER_PROPERTIES`                     | The properties the commands set                                                                              |
| `CELL_PADDING_STYLE_PROPERTIES`, `CELL_BORDER_STYLE_PROPERTIES`, `ROW_STYLE_EXACT_HEIGHT_PROPERTY` | The properties of a named look                                                                               |
| `CELL_PADDING_DEFAULT_PROPERTIES`, `CELL_BORDER_DEFAULT_PROPERTIES`                                | The properties of your defaults                                                                              |
| `CELL_BORDER_BLOCK_WIDTH_PROPERTY`                                                                 | The property for the border width in [cut-off cells](../size/clipped-content.md#cut-off-content)             |
| `CELL_EDGE_ATTRIBUTE`                                                                              | `'data-tt-cell-edge'`                                                                                        |

The padding values go straight into a style object:

```ts
import { CELL_PADDING_VALUES } from '@tiptap/extension-table'

const cellStyle = { paddingTop: CELL_PADDING_VALUES.top, paddingLeft: CELL_PADDING_VALUES.left }
```
