---
description: Select table cells with the mouse, from a button or from code, empty the selected cells, and keep a table selected as one block.
---

# Select cells

Select a row, a column or any group of cells, so that a command such as `setCellAttribute()` or `deleteRow()` acts on them. A cell selection is a rectangle of whole cells.

This demo selects rows, columns and cells:

- Select cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSelectCells)

## Mouse and keyboard

The user makes a cell selection by dragging across cells, by shift-clicking a second cell, or by pressing Shift and an arrow key at the edge of a cell. Select all works [in steps](../api-reference/keyboard-shortcuts.md#select-all): the cell, the table, then the document.

The editor gives each selected cell the class `selectedCell`. The user sees the selection only when your CSS styles that class, as the [starter stylesheet](../install.md#complete-example) does.

## Rows and columns

To select a row or column from a button, pass its index, counted from 0:

```ts
editor.chain().focus().selectRow({ index: 0 }).run()
editor.chain().focus().selectColumn({ index: 1 }).run()
```

A merged cell is selected whole, so the selection can be wider than the row or column. A following `deleteRow()` then deletes every row the merged cell spans, or nothing when these are all rows of the table.

## Cells by position

To select certain cells, call `setCellSelection()` with the two cells at opposite corners of the rectangle. It takes the document position right before each cell, which `TableMap` finds from the row and column. This example selects the first two cells of the first row in the table with the cursor:

```ts
import { findTable, TableMap } from '@tiptap/pm/tables'

const table = findTable(editor.state.selection.$from)

if (table) {
  const map = TableMap.get(table.node)
  const cellAt = (row: number, column: number) => table.start + map.map[row * map.width + column]

  editor.commands.setCellSelection({ anchorCell: cellAt(0, 0), headCell: cellAt(0, 1) })
}
```

## Clear cells

To empty the selected cells without deleting them, call `clearCells()`. It removes the whole content of each cell, not only the selected text, and keeps the cell's attributes, such as the background color:

```ts
editor.chain().focus().clearCells().run()
```

Backspace and Delete do the same on selected cells. When every cell of the table is selected, they delete the table instead.

## Table as one node

When your code selects the table itself, for example from a drag handle, the editor turns that into a cell selection of all its cells. To keep the table selected as one block, turn on `allowTableNodeSelection`:

```ts
TableKit.configure({
  table: { allowTableNodeSelection: true },
})
```

## Commands

The commands return `true` when they ran, and `false` for a row or column the table does not have.

| Command              | Arguments                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `selectRow()`        | `index`, the row index (required), `pos` (default: the table with the cursor)                 |
| `selectColumn()`     | `index`, the column index (required), `pos` (default: the table with the cursor)              |
| `setCellSelection()` | `anchorCell` (required) and `headCell` (default: `anchorCell`), positions right before a cell |
| `clearCells()`       | None                                                                                          |
