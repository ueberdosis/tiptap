---
description: Align the content of table cells, give them a background color, change several cell attributes at once and store your own attribute on a cell.
---

# Cell attributes

Align the content of table cells and header cells and give them a background color. Each setting is an attribute of the cell, so it is saved with the document, while [padding](./padding.md) and [borders](./borders.md) have their own commands.

This demo sets the alignment and background color of cells:

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

## Text alignment

To align the text of the selected cells, set the `align` attribute to `'left'`, `'center'` or `'right'`:

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

To show a toolbar button as pressed, ask which alignment the cell of the cursor has. For a header cell, ask for `'tableHeader'`:

```ts
editor.isActive('tableCell', { align: 'center' })
```

## Vertical alignment

To move the content of the selected cells to the top, middle or bottom of the row, set `verticalAlign` to `'top'`, `'middle'` or `'bottom'`. The effect shows only in a cell whose content is shorter than the row:

```ts
editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()
```

## Background color

To color the selected cells, set `backgroundColor` to a CSS color:

```ts
editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
```

To remove the color, set `backgroundColor` to `null`. When the editor reads HTML, it takes the color from the cell's `style` and keeps it as written.

## Several attributes

To change more than one attribute in a single undo step, pass them all to `setCellAttributes()`:

```ts
editor.chain().focus().setCellAttributes({ align: 'right', backgroundColor: '#fef3c7' }).run()
```

Both commands act on the selected cells, or on the cell that holds the cursor. A misspelled attribute name changes nothing and raises no error.

To remove any of these values, pass `null`. Your stylesheet then decides again. To store attributes of your own, see [Custom cell attributes](./custom-attributes.md).

## Commands

Both commands return `true` when at least one cell changed. They return `false` outside a table, or when the attribute is unknown or already has this value in every selected cell.

| Command               | Arguments                               |
| --------------------- | --------------------------------------- |
| `setCellAttribute()`  | The name of the attribute and its value |
| `setCellAttributes()` | An object of attribute names and values |
