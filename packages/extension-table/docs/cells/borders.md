---
description: Set the borders of a whole table or of single cells, change the line between two cells, and remove borders again.
---

# Cell borders

Set the borders of a whole table or of single cells. The cells show the borders only with the [complete stylesheet](../guides/style.md#complete-stylesheet), which reads these values.

This demo sets the borders of a table and of single cells:

- Cell borders: [Demo](https://embed.tiptap.dev/preview/Nodes/TableBorders)

## Whole table

To set the borders of the table with the cursor, call `setTableBorders()` with the sides to set. Each side takes a CSS border, such as `'2px solid #111827'`:

```ts
editor
  .chain()
  .focus()
  .setTableBorders({ top: '2px solid #111827', insideH: '1px dotted #9ca3af' })
  .run()
```

`top`, `bottom`, `start` and `end` are the outer sides of the table, and `start` is the left one in left-to-right text. `insideH` is every line between two rows, and `insideV` every line between two columns.

A side you leave out stays as it is. A cell's own border wins over the table's, and the table's wins over the default of the stylesheet.

On a page that shows the saved HTML, the outer borders need [a few more rules](../guides/style.md#saved-html).

## Single cells

To give the selected cells, or the cell with the cursor, their own borders, call `setCellBorders()` with `top`, `bottom`, `start` or `end`:

```ts
editor.chain().focus().setCellBorders({ bottom: '2px solid #111827' }).run()
```

The other sides of these cells keep the table's borders.

## Lines between two cells

Two cells share the line between them, and the browser draws only one of their two borders. The wider one wins. At equal width, solid wins over dashed and dotted, and with the same style the upper or left cell wins. So to change that line, set it on both cells.

To use `insideH` or `insideV` for it, first remove the cells' own borders on that side.

## Remove borders

To remove one side, set it to `null`. A cell then takes the table's value again, and a table the stylesheet's. To remove all borders, pass `null` instead of an object:

```ts
editor.chain().focus().setCellBorders({ bottom: null }).run()
editor.chain().focus().setTableBorders(null).run()
```

## Commands

Both commands return `true` when a border changed, and `false` when nothing changed or outside a table. They take the same argument:

| Argument                                                                                    | Effect                                                                       |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| An object with `top`, `bottom`, `start` and `end`, for a table also `insideH` and `insideV` | Sets the sides you pass. Each is a CSS border, or `null` to remove that side |
| `null`                                                                                      | Removes all of them                                                          |
