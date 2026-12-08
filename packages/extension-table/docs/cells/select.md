# Select cells

A cell selection holds whole cells that form a rectangle, unlike a text selection, which holds a range of text. Commands such as `mergeCells()` act on it, and your code can make one with `selectRow()`, `selectColumn()` or `setCellSelection()`.

- Select cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSelectCells)

## Select cells with the mouse and keyboard

The user makes a cell selection by dragging from one cell into another. Shift-click in a second cell does the same while the cursor is in a cell. So does Shift and an arrow key at the edge of a cell.

The editor gives each selected cell the class `selectedCell`, so a selection is visible only when your CSS styles that class. The cells need `position: relative` for a tint drawn with `::after`, as [Style tables](../guides/style.md) shows.

Commands act on the whole cell selection. `mergeCells()` merges it, and `addRowAfter()` adds a row below all selected rows. `setCellAttribute()` sets an attribute on every selected cell, but changes nothing when the cell at the later end of the selection already has the value, as [Cell attributes](./attributes.md#set-an-attribute-on-several-cells) explains. A right-click inside a selection of several cells keeps the selection, so a context menu your app opens on right-click acts on all of them.

## Select a row or column

`selectRow()` selects every cell of a row, and `selectColumn()` every cell of a column. `index` counts from 0, starting at the top row and the left column.

```ts
editor.chain().focus().selectRow({ index: 0 }).run()
editor.chain().focus().selectColumn({ index: 1 }).run()
```

The result is a cell selection, so commands that act on one act on the whole row or column, such as `deleteRow()` or `setCellAttribute()`. A merged cell can make the selection larger. When a cell of the row spans rows 0 and 1, `selectRow({ index: 1 })` selects both rows, and `deleteRow()` then deletes both. The same goes for a merged cell in a column. Both commands act on the table the selection is in. To select a row in another table, pass `pos`, the position of that table or any position inside it, such as `selectRow({ index: 0, pos: tablePos })`. As with [moving rows](../rows-and-columns/move-and-duplicate.md#a-table-the-cursor-is-not-in), a position right before a nested table means the nested table, and in a chain `pos` is read in the document as it is at that step.

## Select cells from code

`setCellSelection()` selects the cells from `anchorCell` to `headCell`. Both are document positions right before a cell. This example selects every cell of the table the cursor is in:

```ts
import { findParentNode } from '@tiptap/core'
import { TableMap } from '@tiptap/pm/tables'

const table = findParentNode(node => node.type.name === 'table')(editor.state.selection)

if (table) {
  const map = TableMap.get(table.node)

  editor.commands.setCellSelection({
    anchorCell: table.start + map.map[0],
    headCell: table.start + map.map[map.map.length - 1],
  })
}
```

`findParentNode()` returns the table as `table.node` and the position where its content starts as `table.start`. `TableMap` lists, for every slot of the grid, the position of the cell that covers it, counted from that start. The first slot is the top-left corner and the last slot is the bottom-right corner, even when a merged cell covers it, so the selection holds the whole table.

## Select the whole table

By default, a node selection of a table, such as `editor.commands.setNodeSelection(table.pos)`, becomes a cell selection of all its cells. To keep the table selected as one node, for example to drag it or to show a menu for the table, set the `allowTableNodeSelection` option to `true`:

```ts
TableKit.configure({
  table: { allowTableNodeSelection: true },
})
```

## Commands

Each command returns `true` when it ran and `false` when it could not run. [Install tables](../install.md#complete-example) has the complete example with the editor.

### selectRow()

Selects every cell of a row. See [Select a row or column](#select-a-row-or-column).

| Argument | Type     | Default       | Description                                          |
| -------- | -------- | ------------- | ---------------------------------------------------- |
| `index`  | `number` | Required      | The index of the row, counted from 0                 |
| `pos`    | `number` | The selection | The position of the table, or any position inside it |

Returns `false` outside a table, for a `pos` outside the document, when the table has no row at `index`, and when its rows have no cells. A table that is [broken](../guides/html-and-markdown.md#repair-a-broken-table) until the editor repairs it returns `false` as well.

### selectColumn()

Selects every cell of a column. See [Select a row or column](#select-a-row-or-column).

| Argument | Type     | Default       | Description                                          |
| -------- | -------- | ------------- | ---------------------------------------------------- |
| `index`  | `number` | Required      | The index of the column, counted from 0              |
| `pos`    | `number` | The selection | The position of the table, or any position inside it |

Returns `false` outside a table, for a `pos` outside the document, and when the table has no column at `index`, which includes a table whose rows have no cells. A table that is [broken](../guides/html-and-markdown.md#repair-a-broken-table) until the editor repairs it returns `false` as well.

### setCellSelection()

Selects the cells in the rectangle from one cell to another. See [Select cells from code](#select-cells-from-code).

| Argument     | Type     | Default      | Description                                                   |
| ------------ | -------- | ------------ | ------------------------------------------------------------- |
| `anchorCell` | `number` | Required     | The position right before the cell where the selection starts |
| `headCell`   | `number` | `anchorCell` | The position right before the cell where it ends              |

Returns `true`.
