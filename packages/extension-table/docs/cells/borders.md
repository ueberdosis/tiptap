---
description: Set the outer border and the inner lines of a table, or the borders of a single cell, as CSS border shorthands.
---

# Borders

A table can set its outer border and the lines between its cells, and a cell can set its own borders, side by side, as in Word. Each border is a CSS border shorthand, such as `1px solid #000`.

This demo sets the borders of a table and of single cells:

- Borders: [Demo](https://embed.tiptap.dev/preview/Nodes/TableBorders)

## Set the borders of a table

`setTableBorders()` sets the borders of the selected table, or of the table around the selection. `editor` is the editor of the [complete example](../install.md#complete-example):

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

The cells show these borders only with the stylesheet of [Style tables](../guides/style.md#padding-and-borders), which reads them. Each key names one part of the table:

| Key             | The border                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `top`, `bottom` | The top and bottom side of the table                                                               |
| `start`, `end`  | The outer sides in the direction of the text, so in a left-to-right table `start` is the left side |
| `insideH`       | Every line between two rows                                                                        |
| `insideV`       | Every line between two columns                                                                     |

Each side changes on its own:

| You pass              | The side                                                                          |
| --------------------- | --------------------------------------------------------------------------------- |
| A border shorthand    | Gets that border                                                                  |
| `null`                | Loses its border and takes the [next one in the order](#which-border-a-side-gets) |
| Nothing for that side | Stays as it is                                                                    |
| `null` for all of it  | `setTableBorders(null)` removes all borders of the table                          |

The table stores its borders in its `borders` attribute, and a cell with borders of its own keeps them.

## Set the borders of a cell

`setCellBorders()` sets the borders of the selected cells, or of the cell with the cursor:

```ts
editor.chain().focus().setCellBorders({ bottom: '3px double #111827' }).run()
```

It takes `top`, `bottom`, `start` and `end`, and each side changes on its own, as in `setTableBorders()`. A side set to `null` takes the table's border again, and `setCellBorders(null)` removes all of the cell's own borders. The cell stores them in its `borders` attribute.

## What counts as a border

A border shorthand has a width, a line style and a color, each at most once and in any order, such as `1px solid #d1d5db`. A `var()` can stand for any of them. These values are not a border shorthand:

| Value                                                            | Example                      |
| ---------------------------------------------------------------- | ---------------------------- |
| An unknown word                                                  | `banana`                     |
| A color function with an unknown word in it, or missing channels | `rgb(banana)`, `rgb(0 0)`    |
| A width with an unknown word in it                               | `calc(banana)`               |
| A value with `;`, quotes, braces or a parenthesis left open      | `1px solid red; color: blue` |

Both commands ignore such a value, so it never removes a side, and return `false` when no side is valid. The editor checks the value as text, so the answer is the same in the browser and on a server.

## Which border a side gets

Each side of a cell takes the first border that is set, in this order:

1. The cell's own border.
2. The table's border: its outer side for a side on the edge of the table, `insideH` or `insideV` for a side between two cells.
3. The border a styling system gives the cell. A styling system is code outside the table extension that gives tables a named look, such as the table styles of a Word document.
4. The default of your stylesheet.

The stylesheet has to read this order, because the extension only stores the values. [Style tables](../guides/style.md#padding-and-borders) has the rules. They tell the edge from the inside by `data-tt-cell-edge`, which the editor sets on each cell on the edge of its table, such as `top start` for the top-left cell.

### Lines between two cells

Two cells next to each other share the line between them, because the stylesheet sets `border-collapse: collapse`. The browser draws the wider of their two borders there, so a cell's own thinner border or `none` loses to its neighbor's.

To change such a line, set that side on both cells. To use `insideH` or `insideV` instead, first remove the cells' own borders on that side, because a cell's own border comes first.

### Borders in clipped cells

With [`clipToRowHeight`](../size/clipped-content.md), cells cut off content that is taller than their row. Where they cut depends on `--tt-table-cell-border-block-width`, the border width your stylesheet sets. A border from these commands that is wider or narrower moves the cut-off line by the difference, unless you update the property too.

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

Both commands return `true` when a border changed. An argument takes a border shorthand or `null` per side, as [Set the borders of a table](#set-the-borders-of-a-table) explains.

### setTableBorders()

Changes the borders of the selected table, or of the table around the selection.

| Argument  | Type                                                          | Description                                                  |
| --------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| `borders` | `{ top?, bottom?, start?, end?, insideH?, insideV? } \| null` | The sides to change. `null` removes all borders of the table |

Returns `false` outside a table, and when the borders do not change, such as when every side given is invalid.

### setCellBorders()

Changes the own borders of the selected cells, or of the cell with the cursor.

| Argument  | Type                                      | Description                                                       |
| --------- | ----------------------------------------- | ----------------------------------------------------------------- |
| `borders` | `{ top?, bottom?, start?, end? } \| null` | The sides to change. `null` removes all of the cell's own borders |

Returns `false` outside a table, and when no cell's borders change.
