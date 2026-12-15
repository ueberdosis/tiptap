---
description: Align the content of table cells, give them a background color, change several cell attributes at once and store your own attribute on a cell.
---

# Cell attributes

You can align the content of table cells and header cells and give them a background color. Each setting is an attribute of the cell, so it is saved with the document. [Padding](./padding.md) and [borders](./borders.md) have their own commands.

This demo sets the alignment and background color of cells:

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

## Align text in a cell

To align the text of the selected cells, set the `align` attribute to `'left'`, `'center'` or `'right'`:

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

To show a toolbar button as pressed, ask which alignment the cell of the cursor has. For a header cell, ask for `'tableHeader'`:

```ts
editor.isActive('tableCell', { align: 'center' })
```

## Align content vertically

To move the content of the selected cells to the top, middle or bottom of the row, set `verticalAlign` to `'top'`, `'middle'` or `'bottom'`. The effect shows only in a row that is taller than its content:

```ts
editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()
```

## Give a cell a background color

To color the selected cells, set `backgroundColor` to a CSS color:

```ts
editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
```

To remove the color, set `backgroundColor` to `null`. When the editor reads HTML, it takes the color from the cell's `style` and keeps it as written.

## Set several attributes at once

To change more than one attribute in a single undo step, pass them all to `setCellAttributes()`:

```ts
editor.chain().focus().setCellAttributes({ align: 'right', backgroundColor: '#fef3c7' }).run()
```

Both commands act on the selected cells, or on the cell that holds the cursor. A misspelled attribute name changes nothing and raises no error.

To remove any of these values, pass `null`. Your stylesheet then decides again. To store attributes of your own, see [Custom cell attributes](./custom-attributes.md).

## Commands

Both commands return `true` when at least one cell changed.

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
