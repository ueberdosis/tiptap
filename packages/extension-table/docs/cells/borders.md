---
description: Set the lines around and between cells, for a whole table or for the selected cells.
---

# Cell borders

Set the lines around and between cells, for a whole table or for the selected cells. To see them, you need the [complete stylesheet](../guides/style.md#complete-stylesheet), because the starter stylesheet from the install page does not show them.

Click a cell, then use the buttons to change the borders of the whole table or only of that cell:

- Cell borders: [Demo](https://embed.tiptap.dev/preview/Nodes/TableBorders)

## Whole table

To set the borders of the table with the cursor, call `setTableBorders()` with a CSS border per side. This call draws a thick frame with dashed lines between the rows, and no lines between the columns:

```ts
editor
  .chain()
  .focus()
  .setTableBorders({
    top: '2px solid #111827',
    bottom: '2px solid #111827',
    start: '2px solid #111827',
    end: '2px solid #111827',
    insideH: '1px dashed #9ca3af',
    insideV: 'none',
  })
  .run()
```

`start` is the left side in left-to-right text, and `end` the right side. `insideH` is for the lines between rows, and `insideV` for the lines between columns. Sides you leave out stay as they are. To change the default for all tables, edit your [stylesheet](../guides/style.md#padding-and-border-colors).

## Selected cells

To set the borders of the [selected cells](./select.md), or of the cell with the cursor, call `setCellBorders()`. This call draws a red line under each of the cells:

```ts
editor.chain().focus().setCellBorders({ bottom: '2px solid #e11d48' }).run()
```

A cell has the sides `top`, `bottom`, `start` and `end`. Those you leave out stay as they are.

## Line between two cells

Both cells have a border on the line between them, and the browser shows only one. To make yours show:

- **Changing the line.** Use a thicker border than the other cell has, or set the same border on both cells, as `bottom` of the upper one and `top` of the lower one.
- **Hiding the line.** Use `'hidden'` on one of the cells. With `'none'`, the border of the other cell still shows.

This call hides the line under the cell with the cursor:

```ts
editor.chain().focus().setCellBorders({ bottom: 'hidden' }).run()
```

## Remove the borders

To remove the borders, pass `null`, either for one side or for all of them:

```ts
// Only the bottom side of the selected cells
editor.chain().focus().setCellBorders({ bottom: null }).run()

// All sides of the selected cells
editor.chain().focus().setCellBorders(null).run()

// All sides of the table
editor.chain().focus().setTableBorders(null).run()
```

The cells then show the borders of the table again, or those of your stylesheet. For a table without any lines, set all six sides to `'none'`.

## Which border wins

A cell's own borders win over the table's on each side they set, and both win over your stylesheet. A cell keeps its own borders when you change or remove those of the table.

## The borders do not show

When a command changes nothing in the editor, check your stylesheet and the value:

- **The stylesheet has a fixed border.** A rule such as `td { border: 1px solid #d1d5db }` ignores what the commands set. Replace it with the rules of the [complete stylesheet](../guides/style.md#complete-stylesheet).
- **The value has no line style.** `'1px #e11d48'` draws nothing, as in CSS. Write `'1px solid #e11d48'`.
- **The side is called `left` or `right`.** The commands ignore these names without an error. Use `start` and `end`.
