# Cell padding

The padding is the space between the border of a cell and its content. A table can set the padding of all its cells, and a cell can set its own, side by side, as in Word.

- Cell padding: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellPadding)

## Set the padding of a table

`setTableCellPadding()` sets the padding of every cell in the table with the cursor, in pixels per side. `editor` is the editor of the [complete example](../install.md#complete-example):

```ts
editor.chain().focus().setTableCellPadding({ top: 4, right: 12, bottom: 4, left: 12 }).run()
```

A side you leave out keeps the default padding of your CSS. `null` removes the table's padding. The cells show the padding only with the stylesheet of [Style tables](../guides/style.md#padding), which reads it. The table stores it in its `cellPadding` attribute, and a cell with padding of its own keeps it.

## Set the padding of a cell

`setCellPadding()` changes the padding of the selected cells, or of the cell with the cursor, one side at a time:

```ts
editor.chain().focus().setCellPadding({ left: 24 }).run()
```

A number sets that side, `null` removes it so the cell takes the table's padding again, and a side you leave out stays as it is. `setCellPadding(null)` removes all of a cell's own padding. The cell stores it in its `padding` attribute.

## Which padding a cell gets

Each side of a cell takes the first padding that is set, in this order:

1. The cell's own padding.
2. The table's padding.
3. The padding a styling system gives the cell. A styling system is code outside the table extension that gives tables a named look, such as the table styles of a Word document.
4. The default of your stylesheet.

The stylesheet has to read this order, because the extension only stores the values. [Style tables](../guides/style.md#padding) has the rule that does it. Without it, the commands store the padding, but the cells do not show it.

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

Pasted HTML with these properties keeps its padding, as long as the values are in pixels. The sides are physical, `top`, `right`, `bottom` and `left`, so they stay the same in a right-to-left document.

## Commands

Both commands act on the table or the cells around the selection.

### setTableCellPadding()

Sets the padding of the cells of the table with the cursor.

| Argument  | Type                                       | Description                                                                                      |
| --------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `padding` | `{ top?, right?, bottom?, left? } \| null` | Pixels per side. A value below 0 or not a number is left out. `null` removes the table's padding |

Returns `false` outside a table, and when the padding is already the same.

### setCellPadding()

Changes the own padding of the selected cells, or of the cell with the cursor, side by side.

| Argument  | Type                                       | Description                                                                                                                  |
| --------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `padding` | `{ top?, right?, bottom?, left? } \| null` | A number sets a side, `null` removes it, a side left out stays. `null` for the whole argument removes the cell's own padding |

Returns `false` outside a table, and when no cell's padding changes.
