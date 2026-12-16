---
description: Give table rows an exact or a minimum height, let users drag rows, and keep exact heights in Word.
---

# Row heights

Give a table row a height from a button, or let the user drag its bottom border.

Click a row in this demo and use the buttons, or drag a border:

- Row heights: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowHeights)

## Set or remove a height

To make the row with the cursor at least 100 pixels tall, set its attribute `rowHeight`. With selected cells, each of their rows gets the height:

```ts
editor
  .chain()
  .focus()
  .updateAttributes('tableRow', { rowHeight: { rule: 'atLeast', value: 100 } })
  .run()
```

To remove the height, set the attribute to `null`:

```ts
editor.chain().focus().updateAttributes('tableRow', { rowHeight: null }).run()
```

Rows that the user pastes into an existing table lose their heights.

## Exact or minimum height

The `rule` decides what happens when the content needs more room than `value`:

- **Minimum height, `'atLeast'`.** The row grows with its content.
- **Exact height, `'exact'`.** The row keeps its height and cuts off the rest. This needs the option `clipToRowHeight`, which [Clipped content](./clipped-content.md#cut-off-content) explains. Without it, the row grows here too.

## Let users resize rows

To let the user drag the bottom border of a row, turn on the table option `rowResizable`:

```ts
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const extensions = [StarterKit, TableKit.configure({ table: { rowResizable: true } })]
```

The [starter stylesheet](../install.md#complete-example) does not draw the handle on the border, so add it:

```css
.tiptap .row-resize-handle {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 4px;
  background-color: #3b82f6;
  pointer-events: none;
}

.tiptap.row-resize-cursor:not(.resize-cursor) {
  cursor: row-resize;
}
```

A dragged row gets a minimum height, and a row with an exact height keeps its rule. After [`setRowResizeBelowContent(true)`](./clipped-content.md#let-users-drag-a-row-below-its-content), a row that the user drags below its content gets an exact height. A double-click on the border removes the height.

## Copy exact rows to Word

When the user copies a table to Word, rows with an exact height arrive with a minimum height. To keep them exact, turn on the row option `wordClipboard`:

```ts
TableKit.configure({ tableRow: { wordClipboard: true } })
```

The option does not work together with a `clipboardSerializer` of your own, because an editor uses only one.
