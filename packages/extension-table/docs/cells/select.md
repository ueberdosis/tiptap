---
description: Select rows, columns or single cells of a table from code, and empty the selected cells.
---

# Select cells

Select a row, a column or any rectangle of cells from your own buttons, and style how the selection looks.

The user selects cells by dragging across them or with the [keyboard](../api-reference/keyboard-shortcuts.md). This makes a cell selection, a rectangle of whole cells. Commands such as `toggleBold()` or `mergeCells()` then act on all of its cells.

In this demo, drag across cells, or click a cell and select its row or column:

- Select cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSelectCells)

## Select a row or column

To select the row with the cursor, get its index with `selectedRect()` and pass it to `selectRow()`:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

// In the click handler of a button
if (isInTable(editor.state)) {
  const { top } = selectedRect(editor.state)

  editor.chain().focus().selectRow({ index: top }).run()
}
```

For the column, take `left` instead of `top` and call `selectColumn({ index: left })`. Both are counted from 0.

When a merged cell in the row spans more rows, they are selected too, and [`deleteRow()`](../rows-and-columns/add-and-delete.md#delete) then applies to all of them.

To select in a table the cursor is not in, pass `pos` too, as [Drag handle](../rows-and-columns/move-and-duplicate.md#drag-handle) explains.

## Select certain cells

To select a rectangle of cells, pass two opposite corners to `setCellSelection()`. Each corner is a position, the number that says where in the document the cell starts. In the table with the cursor, this example selects the first two cells of the second and third row:

```ts
import { selectedRect } from '@tiptap/pm/tables'

const { map, tableStart } = selectedRect(editor.state)
const cellAt = (row: number, column: number) => tableStart + map.map[row * map.width + column]

editor
  .chain()
  .focus()
  .setCellSelection({ anchorCell: cellAt(1, 0), headCell: cellAt(2, 1) })
  .run()
```

For a single cell, leave out `headCell`.

## Style selected cells

Each selected cell has the class `selectedCell` in the editor, and the [starter stylesheet](../install.md#complete-example) colors these cells blue. To change the color, see [Selected cells](../guides/style.md#selected-cells).

## Empty cells

To remove the content of the selected cells, or of the cell with the cursor, call `clearCells()`. The cells keep their color and other attributes:

```ts
editor.chain().focus().clearCells().run()
```

The Delete key deletes the whole table when every cell is selected. `clearCells()` keeps the empty table.

## Select a table as one block

To select a table as one block, for example from a drag handle, turn on `allowTableNodeSelection`. Without it, the editor selects all cells instead:

```ts
TableKit.configure({ table: { allowTableNodeSelection: true } })
```

Then select the table with the cursor by its position:

```ts
import { selectedRect } from '@tiptap/pm/tables'

const { tableStart } = selectedRect(editor.state)

editor
  .chain()
  .focus()
  .setNodeSelection(tableStart - 1)
  .run()
```

To show the selection, style the class `ProseMirror-selectednode` on the element around the table:

```css
.tiptap .tableWrapper.ProseMirror-selectednode {
  outline: 2px solid #3b82f6;
}
```
