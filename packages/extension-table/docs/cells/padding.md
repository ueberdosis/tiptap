---
description: Set the space between the border of a cell and its content for a whole table or for single cells.
---

# Cell padding

The padding is the space between the border of a cell and its content. A table can set the padding of all its cells, and a cell can set its own, side by side, as in Word.

This demo sets the padding of a table and of single cells:

- Cell padding: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellPadding)

## Set the padding of a table

`setTableCellPadding()` changes the padding of every cell in the selected table, or the table around the selection, in pixels, one side at a time like `setCellPadding()`. `editor` is the editor of the [complete example](../install.md#complete-example):

```ts
editor.chain().focus().setTableCellPadding({ top: 4, right: 12, bottom: 4, left: 12 }).run()
```

A number sets that side, `null` removes it, and a side you leave out stays as the table has it. A side the table has not set falls back to a styling system's padding, then to the default of your CSS. `setTableCellPadding(null)` removes all of the table's padding. A value below 0, too large to store or not a number is ignored, so it never removes a side. Values are rounded to hundredths of a pixel, so `0.001` is stored as `0`. The cells show the padding only with the stylesheet of [Style tables](../guides/style.md#padding-and-borders), which reads it. The table stores it in its `cellPadding` attribute, and a cell with padding of its own keeps it.

## Set the padding of a cell

`setCellPadding()` changes the padding of the selected cells, or of the cell with the cursor, one side at a time:

```ts
editor.chain().focus().setCellPadding({ left: 24 }).run()
```

A number sets that side, `null` removes it so the cell takes the table's padding again, and a side you leave out stays as it is. `setCellPadding(null)` removes all of a cell's own padding. A value below 0, too large to store or not a number is ignored. The cell stores it in its `padding` attribute.

A row or column you add with `addRowAfter()` or `addColumnAfter()` starts with cells without padding of their own, so they take the table's padding.

## Which padding a cell gets

Each side of a cell takes the first padding that is set, in this order:

1. The cell's own padding.
2. The table's padding.
3. The padding a styling system gives the cell. A styling system is code outside the table extension that gives tables a named look, such as the table styles of a Word document.
4. The default of your stylesheet.

The stylesheet has to read this order, because the extension only stores the values. [Style tables](../guides/style.md#padding-and-borders) has the rule that does it. Without it, the commands store the padding, but the cells do not show it.

The padding also sets where a row with an exact height cuts off its content, as [Content taller than its row](../size/clipped-content.md) describes.

## Padding in HTML

The padding is stored as CSS custom properties in the inline style, on the `<table>` for the table and on the cell for a cell:

```html
<table style="--tt-table-cell-padding-top: 4px; --tt-table-cell-padding-bottom: 4px;">
  <tbody>
    <tr>
      <td style="--tt-table-cell-padding-left: 24px;"><p>Total</p></td>
    </tr>
  </tbody>
</table>
```

Pasted HTML with these properties keeps its padding, as long as the values are in pixels. When a style sets a side more than once, the editor reads the value a browser would use: one marked `!important`, or else the last one. The sides are physical, `top`, `right`, `bottom` and `left`, so they stay the same in a right-to-left document.

An Extension that keeps the whole `style` of a `<table>` in an attribute of its own, such as a global `style` attribute, keeps these properties there too. The table's `cellPadding` wins while it sets a side. After `setTableCellPadding(null)`, or `null` for a side, that side shows the value from the other attribute again, so remove the property there as well. The table extension does not change attributes it does not own.

## Commands

`setTableCellPadding()` acts on the selected table, or the table around the selection. `setCellPadding()` acts on the selected cells, or the cell around the selection.

### setTableCellPadding()

Changes the padding of the cells of the selected table, or the table around the selection, side by side.

| Argument  | Type                                       | Description                                                                                                                                                                               |
| --------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `padding` | `{ top?, right?, bottom?, left? } \| null` | A number sets a side, `null` removes it, a side left out stays. A value below 0, too large to store or not a number is ignored. `null` for the whole argument removes the table's padding |

Returns `false` outside a table, and when the padding does not change, such as when every side given is invalid.

### setCellPadding()

Changes the own padding of the selected cells, or of the cell with the cursor, side by side.

| Argument  | Type                                       | Description                                                                                                                                                                                  |
| --------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `padding` | `{ top?, right?, bottom?, left? } \| null` | A number sets a side, `null` removes it, a side left out stays. A value below 0, too large to store or not a number is ignored. `null` for the whole argument removes the cell's own padding |

Returns `false` outside a table, and when no cell's padding changes.
