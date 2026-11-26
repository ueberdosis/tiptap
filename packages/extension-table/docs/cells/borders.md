# Borders

A table can set its outer border and the lines between its cells, and a cell can set its own borders, side by side, as in Word. Each border is a CSS border shorthand, such as `1px solid #000`.

- Borders: [Demo](https://embed.tiptap.dev/preview/Nodes/TableBorders)

## Set the borders of a table

`setTableBorders()` sets the borders of the table with the cursor. `editor` is the editor of the [complete example](../install.md#complete-example):

```ts
editor
  .chain()
  .focus()
  .setTableBorders({
    top: '2px solid #111827',
    bottom: '2px solid #111827',
    insideH: '1px solid #d1d5db',
  })
  .run()
```

`top`, `bottom`, `start` and `end` are the outer sides of the table. `start` and `end` follow the direction of the text, so in a left-to-right table `start` is the left side. `insideH` is every line between two rows, and `insideV` every line between two columns.

A side you leave out keeps the default border of your CSS, and `null` removes the table's borders. The cells show the borders only with the stylesheet of [Style tables](../guides/style.md#padding-and-borders), which reads them. The table stores them in its `borders` attribute, and a cell with borders of its own keeps them.

## Set the borders of a cell

`setCellBorders()` changes the borders of the selected cells, or of the cell with the cursor, one side at a time:

```ts
editor.chain().focus().setCellBorders({ bottom: '3px double #111827' }).run()
```

A shorthand sets that side, `null` removes it so the cell takes the table's border again, and a side you leave out stays as it is. `setCellBorders(null)` removes all of a cell's own borders. The cell stores them in its `borders` attribute.

A value with `;`, quotes or braces is not a border shorthand and is left out.

## Which border a side gets

Each side of a cell takes the first border that is set, in this order:

1. The cell's own border.
2. The table's border: its outer side for a side on the edge of the table, `insideH` or `insideV` for a side between two cells.
3. The border a styling system gives the cell. A styling system is code outside the table extension that gives tables a named look, such as the table styles of a Word document.
4. The default of your stylesheet.

The stylesheet has to read this order, because the extension only stores the values. To tell the edge from the inside, the editor marks each cell on the edge of its table with `data-tt-cell-edge`, such as `top start` for the top-left cell. [Style tables](../guides/style.md#padding-and-borders) has the rules that use it.

## Borders in HTML

The borders are stored as CSS custom properties in the inline style, on the `<table>` for the table and on the cell for a cell:

```html
<table
  style="--tt-table-border-top: 2px solid #111827; --tt-table-border-inside-h: 1px solid #d1d5db;"
>
  <tbody>
    <tr>
      <td style="--tt-table-cell-border-bottom: 3px double #111827;"><p>Total</p></td>
    </tr>
  </tbody>
</table>
```

Pasted HTML with these properties keeps its borders.

`data-tt-cell-edge` is only in the editor, so a page that shows the saved HTML cannot tell the edge from the inside with it. In a table without merged cells, select the edge cells there with `:first-child` and `:last-child` of the rows and cells instead.

## Commands

Both commands act on the table or the cells around the selection.

### setTableBorders()

Sets the borders of the table with the cursor.

| Argument  | Type                                                          | Description                                                     |
| --------- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| `borders` | `{ top?, bottom?, start?, end?, insideH?, insideV? } \| null` | A border shorthand per side. `null` removes the table's borders |

Returns `false` outside a table, and when the borders are already the same.

### setCellBorders()

Changes the own borders of the selected cells, or of the cell with the cursor, side by side.

| Argument  | Type                                      | Description                                                                                                                     |
| --------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `borders` | `{ top?, bottom?, start?, end? } \| null` | A shorthand sets a side, `null` removes it, a side left out stays. `null` for the whole argument removes the cell's own borders |

Returns `false` outside a table, and when no cell's borders change.
