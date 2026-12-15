---
description: Set the padding of all cells of a table or of single cells, and remove it again.
---

# Cell padding

Set the space between a cell's border and its content, for a whole table or for single cells. The cells show it only with the [complete stylesheet](../guides/style.md#complete-stylesheet), which reads these values.

This demo sets the padding of a table and of single cells:

- Cell padding: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellPadding)

## Whole table

To pad every cell of the table with the cursor, call `setTableCellPadding()` with the sides to set. The numbers are pixels:

```ts
editor.chain().focus().setTableCellPadding({ top: 4, bottom: 4 }).run()
```

A side you leave out stays as it is. A cell's own padding wins over the table's, and the table's wins over the default of the stylesheet.

## Single cells

To pad the selected cells, or the cell with the cursor, call `setCellPadding()`:

```ts
editor.chain().focus().setCellPadding({ left: 12 }).run()
```

The other sides of these cells keep the table's padding.

## Remove padding

To remove one side, set it to `null`. A cell then takes the table's value again, and a table the stylesheet's. To remove all padding, pass `null` instead of an object:

```ts
editor.chain().focus().setCellPadding({ left: null }).run()
editor.chain().focus().setTableCellPadding(null).run()
```

## Commands

Both commands return `true` when the padding changed, and `false` when nothing changed or outside a table. They take the same argument:

| Argument                       | Effect                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| `{ top, right, bottom, left }` | Sets the sides you pass. Each is a number of pixels, or `null` to remove that side |
| `null`                         | Removes all of it                                                                  |
