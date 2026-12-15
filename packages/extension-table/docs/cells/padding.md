---
description: Set the space between the content and the edge of a cell, for a whole table or for the selected cells.
---

# Cell padding

Set the space between the content and the edge of a cell, for a whole table or for the selected cells. To see it, you need the [complete stylesheet](../guides/style.md#complete-stylesheet), because the starter stylesheet from the install page does not show it.

Click a cell, then use the buttons to pad the whole table or only that cell:

- Cell padding: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellPadding)

## Whole table

To set the padding of all cells in the table with the cursor, call `setTableCellPadding()` with a number of pixels per side:

```ts
editor.chain().focus().setTableCellPadding({ top: 12, right: 16, bottom: 12, left: 16 }).run()
```

Sides you leave out stay as they are. To change the default for all tables, edit your [stylesheet](../guides/style.md#padding-and-border-colors).

## Selected cells

To set the padding of the [selected cells](./select.md), or of the cell with the cursor, call `setCellPadding()`. This call indents the content of the cells and leaves their other sides alone:

```ts
editor.chain().focus().setCellPadding({ left: 24 }).run()
```

## Remove the padding

To remove the padding, pass `null`, either for one side or for all of them:

```ts
// Only the left side of the selected cells
editor.chain().focus().setCellPadding({ left: null }).run()

// All sides of the selected cells
editor.chain().focus().setCellPadding(null).run()

// All sides of the table
editor.chain().focus().setTableCellPadding(null).run()
```

The cells then show the padding of the table again, or that of your stylesheet. For cells without any padding, set the sides to `0`.

## Which padding wins

A cell's own padding wins over the table's on each side it sets, and both win over your stylesheet. A cell keeps its own padding when you change or remove that of the table.

## The padding does not show

When a command changes nothing in the editor, check your stylesheet and the value:

- **The stylesheet has a fixed padding.** A rule such as `td { padding: 6px 8px }` ignores what the commands set. Replace it with the rules of the [complete stylesheet](../guides/style.md#complete-stylesheet).
- **The value is not a number.** The commands ignore a string such as `'12px'` without an error. Pass `12`.
