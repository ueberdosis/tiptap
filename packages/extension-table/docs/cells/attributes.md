---
description: Align the content of table cells, give them a background color, change several cell attributes at once and store your own attribute on a cell.
---

# Cell attributes

A cell stores settings such as its text alignment and background color as attributes, and you change them with a command on the selected cells. You can also add attributes of your own.

This demo sets the alignment and background color of cells:

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

## Align text in a cell

To align the text of the selected cells, set the `align` attribute to `'left'`, `'center'` or `'right'`. `editor` is the editor of the [complete example](../install.md#complete-example):

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

Setting `align` to `null` removes it, so the cell takes the alignment of your stylesheet again. Header cells have the same attributes as other cells, so everything on this page works on both.

## Align content vertically

To move the content of the selected cells to the top, middle or bottom of the row, set `verticalAlign` to `'top'`, `'middle'` or `'bottom'`. The effect shows only in a row that is taller than its content:

```ts
editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()
```

Setting `verticalAlign` to `null` removes it, so your stylesheet decides.

## Give a cell a background color

To color the selected cells, set `backgroundColor` to any CSS color:

```ts
editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
```

Setting `backgroundColor` to `null` removes the color. When the editor reads HTML, it takes the color from the cell's `style` and keeps it as written.

## Set several attributes at once

To change more than one attribute in a single undo step, pass them all to `setCellAttributes()`:

```ts
editor.chain().focus().setCellAttributes({ align: 'right', backgroundColor: '#fef3c7' }).run()
```

Both commands act on every cell of a cell selection, or on the cell that holds the cursor. A cell skips an attribute it does not define, so a misspelled name changes nothing and raises no error.

To reset an attribute to its default, pass `undefined`. With `setCellAttributes()`, `null` resets too. With `setCellAttribute()`, `null` is stored as it is, which matters only for an attribute whose default is not `null`. For `colspan` and `rowspan`, `null` sets `1`, since they are counts.

## Add your own attribute

To store more on a cell, such as a status, extend `TableCell` with the attribute and turn off the original cell in `TableKit`. Spread `this.parent?.()` to keep the attributes the cell already has:

```ts
import { TableCell, TableKit } from '@tiptap/extension-table'

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      status: {
        default: null,
        parseHTML: element => element.getAttribute('data-status'),
        renderHTML: attributes => (attributes.status ? { 'data-status': attributes.status } : {}),
      },
    }
  },
})

const extensions = [TableKit.configure({ tableCell: false }), CustomTableCell]
```

The cell now writes `<td data-status="done">` and reads the attribute back from HTML. `setCellAttribute('status', 'done')` sets it.

Header cells are a node of their own, so they have the attribute only when you extend `TableHeader` the same way and set `tableHeader: false`. Until then, the commands skip them.

## Commands

Both commands act on the selected cells.

### setCellAttribute()

Sets one attribute on the selected cells.

```ts
editor.commands.setCellAttribute('align', 'right')
```

Takes the attribute name and its value. Returns `false` outside a table. It also returns `false` when no selected cell defines the attribute or every selected cell already has the value.

### setCellAttributes()

Sets several attributes on the selected cells in one undo step.

```ts
editor.commands.setCellAttributes({ align: 'right', backgroundColor: null })
```

Takes an object of attribute names and values. Returns `false` outside a table, or when no selected cell changes.
