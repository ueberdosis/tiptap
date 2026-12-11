---
description: Set the outer border and the inner lines of a table, or the borders of a single cell, as CSS border shorthands.
---

# Borders

A table can set its outer border and the lines between its cells, and a cell can set its own borders, side by side, as in Word. Each border is a CSS border shorthand, such as `1px solid #000`.

This demo sets the borders of a table and of single cells:

- Borders: [Demo](https://embed.tiptap.dev/preview/Nodes/TableBorders)

## Set the borders of a table

`setTableBorders()` changes the borders of the selected table, or the table around the selection, one side at a time like `setCellBorders()`. `editor` is the editor of the [complete example](../install.md#complete-example):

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

A shorthand sets that side, `null` removes it, and a side you leave out stays as the table has it. A side the table has not set falls back to a styling system's border, then to the default of your CSS. `setTableBorders(null)` removes all of the table's borders. The cells show the borders only with the stylesheet of [Style tables](../guides/style.md#padding-and-borders), which reads them. The table stores them in its `borders` attribute, and a cell with borders of its own keeps them.

## Set the borders of a cell

`setCellBorders()` changes the borders of the selected cells, or of the cell with the cursor, one side at a time:

```ts
editor.chain().focus().setCellBorders({ bottom: '3px double #111827' }).run()
```

A shorthand sets that side, `null` removes it so the cell takes the table's border again, and a side you leave out stays as it is. `setCellBorders(null)` removes all of a cell's own borders. The cell stores them in its `borders` attribute.

A border shorthand has a width, a line style and a color, each at most once and in any order, such as `1px solid #d1d5db`. A `var()` can stand for any of them. A value like `banana`, a color function with something other than numbers, colors and keywords in it such as `rgb(banana)`, a color function with missing channels such as `rgb(0 0)`, a width such as `calc(banana)`, or a value with `;`, quotes, braces or a parenthesis that is not closed, is not a border shorthand. The editor checks the value as text, so it gives the same answer in the browser and on a server. Both commands ignore it, so it never removes a side, and return `false` when no side is valid.

## Which border a side gets

Each side of a cell takes the first border that is set, in this order:

1. The cell's own border.
2. The table's border: its outer side for a side on the edge of the table, `insideH` or `insideV` for a side between two cells.
3. The border a styling system gives the cell. A styling system is code outside the table extension that gives tables a named look, such as the table styles of a Word document.
4. The default of your stylesheet.

Two cells next to each other share the line between them, because the stylesheet sets `border-collapse: collapse`. The browser draws the wider of their two borders there, so a cell's own thinner border or `none` loses to its neighbour's. To change a line between two cells, set that side on both cells. To use `insideH` or `insideV` on the table instead, first remove the cells' own borders on that side, because a cell's own border comes first.

The stylesheet has to read this order, because the extension only stores the values. To tell the edge from the inside, the editor marks each cell on the edge of its table with `data-tt-cell-edge`, such as `top start` for the top-left cell. [Style tables](../guides/style.md#padding-and-borders) has the rules that use it.

With [`clipToRowHeight`](../size/clipped-content.md), cells cut off their content at the row height minus `--tt-table-cell-border-block-width`, which your stylesheet sets. A border set with these commands that is wider or narrower than the stylesheet's moves the cut-off line by the difference, unless you update the property too.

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

Pasted HTML with these properties keeps its borders. When a style sets a side more than once, the editor reads the value a browser would use: one marked `!important`, or else the last one.

`data-tt-cell-edge` is only in the editor, so a page that shows the saved HTML cannot tell the edge from the inside with it. In a table without merged cells, select the edge cells there with `:first-child` and `:last-child` of the rows and cells instead.

## Commands

`setTableBorders()` acts on the selected table, or the table around the selection. `setCellBorders()` acts on the selected cells, or the cell around the selection.

### setTableBorders()

Changes the borders of the selected table, or the table around the selection, side by side.

| Argument  | Type                                                          | Description                                                                                                                  |
| --------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `borders` | `{ top?, bottom?, start?, end?, insideH?, insideV? } \| null` | A shorthand sets a side, `null` removes it, a side left out stays. `null` for the whole argument removes the table's borders |

Returns `false` outside a table, and when the borders do not change, such as when every side given is invalid.

### setCellBorders()

Changes the own borders of the selected cells, or of the cell with the cursor, side by side.

| Argument  | Type                                      | Description                                                                                                                     |
| --------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `borders` | `{ top?, bottom?, start?, end? } \| null` | A shorthand sets a side, `null` removes it, a side left out stays. `null` for the whole argument removes the cell's own borders |

Returns `false` outside a table, and when no cell's borders change.
