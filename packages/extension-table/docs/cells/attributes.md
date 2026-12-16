---
description: Align the text of table cells, place it at the top, middle or bottom, and give cells a background color.
keywords: [shading]
---

# Cell attributes

Align the text of a cell, place it at the top, middle or bottom, and give the cell a background color. [Padding](./padding.md) and [borders](./borders.md) have commands of their own.

Click a cell or drag across several, then use the buttons:

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

`setCellAttribute()` changes the cell with the cursor, or all selected cells. It takes the name of the attribute and the value. A misspelled name changes nothing and shows no error.

## Text alignment

To center the text of a cell, set `align`:

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

The value is `'left'`, `'center'` or `'right'`. A paragraph that the user aligned with the [TextAlign](/editor/extensions/functionality/textalign) extension keeps its own alignment.

## Vertical alignment

To place the content in the middle of the row's height, set `verticalAlign`:

```ts
editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()
```

The value is `'top'`, `'middle'` or `'bottom'`. You see a difference only in a cell whose row is taller than its content.

## Background color

To make a cell yellow, set `backgroundColor` to a CSS color:

```ts
editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
```

To color a whole row or column, [select it](./select.md#select-a-row-or-column) first.

Cells pasted from another app bring their colors along. To prevent that, [remove pasted colors](./custom-attributes.md#remove-pasted-colors).

## Several attributes at once

To center the text on a yellow background with one call, pass an object to `setCellAttributes()`:

```ts
editor.chain().focus().setCellAttributes({ align: 'center', backgroundColor: '#fef3c7' }).run()
```

Attributes you leave out keep their value.

## Remove a value

To remove a color or an alignment, set it to `null`. The cell then looks as your stylesheet says:

```ts
editor.chain().focus().setCellAttribute('backgroundColor', null).run()
```
