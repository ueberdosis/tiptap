---
description: Align the content of table cells, give them a background color, change several cell attributes at once and store your own attribute on a cell.
---

# Cell attributes

A cell, header cells included, stores settings such as its text alignment and background color as attributes, and you change them with a command on the selected cells. You can add attributes of your own too.

This demo sets the alignment and background color of cells:

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

## Align text in a cell

To align the text of the selected cells, set the `align` attribute to `'left'`, `'center'` or `'right'`.:

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

Setting `align` to `null` removes it, so the cell takes the alignment of your stylesheet again.

## Align content vertically

To move the content of the selected cells to the top, middle or bottom of the row, set `verticalAlign` to `'top'`, `'middle'` or `'bottom'`. The effect shows only in a row that is taller than its content:

```ts
editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()
```

Setting `verticalAlign` to `null` removes it, so your stylesheet decides.

## Give a cell a background color

To color the selected cells, set `backgroundColor` to a CSS color:

```ts
editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
```

Setting `backgroundColor` to `null` removes the color.

## Set several attributes at once

To change more than one attribute in a single undo step, pass them all to `setCellAttributes()`:

```ts
editor.chain().focus().setCellAttributes({ align: 'right', backgroundColor: '#fef3c7' }).run()
```

Both commands act on the selected cells, or on the cell that holds the cursor. A misspelled attribute name changes nothing and raises no error.

To remove a value again, pass `null`. To store your own attributes too, see [Custom cell attributes](./custom-attributes.md).

## Commands

Both commands act on the selected cells, as the sections above show.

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
