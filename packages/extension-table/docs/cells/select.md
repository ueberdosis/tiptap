---
description: Select whole cells, rows and columns with commands, and read how a cell selection behaves.
---

# Select cells

A cell selection holds whole cells that form a rectangle, unlike a text selection, which holds a range of text. Commands such as `mergeCells()` act on it, and your code can make one with `selectRow()`, `selectColumn()` or `setCellSelection()`.

This demo selects cells, rows and columns:

- Select cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableSelectCells)

## Select cells with the mouse and keyboard

The user makes a cell selection by dragging from one cell into another. Shift-click in a second cell does the same while the cursor is in a cell. So does Shift and an arrow key at the edge of a cell.

The editor gives each selected cell the class `selectedCell`, so a selection is visible only when your CSS styles that class. The cells need `position: relative` for a tint drawn with `::after`, as [Style tables](../guides/style.md) shows.

Commands act on the whole cell selection. `mergeCells()` merges it, and `addRowAfter()` adds a row below all selected rows. `setCellAttribute()` sets an attribute on every selected cell, also when some of them already have the value. A right-click inside a selection of several cells keeps the selection, so a context menu your app opens on right-click acts on all of them.

## Select a row or column

`selectRow()` selects every cell of a row, and `selectColumn()` every cell of a column. `index` counts from 0, starting at the top row and the left column.

```ts
editor.chain().focus().selectRow({ index: 0 }).run()
editor.chain().focus().selectColumn({ index: 1 }).run()
```

The result is a cell selection, so commands that act on one act on the whole row or column, such as `deleteRow()` or `setCellAttribute()`. A merged cell can make the selection larger. When a cell of the row spans rows 0 and 1, `selectRow({ index: 1 })` selects both rows, and `deleteRow()` then deletes both. The same goes for a merged cell in a column. Both commands act on the table the selection is in. To select a row in another table, pass `pos`, the position of that table or any position inside it, such as `selectRow({ index: 0, pos: tablePos })`. As with [moving rows](../rows-and-columns/move-and-duplicate.md#a-table-the-cursor-is-not-in), a position right before a nested table means the nested table, and in a chain `pos` is read in the document as it is at that step.

## Select all in a table

In a table cell, select all widens the selection one step at a time. Select all is Mod-A, which is Cmd-A on macOS and Ctrl-A on other systems:

1. The first Mod-A selects the content of the cell.
2. The second selects every cell of the table, as a cell selection.
3. The third selects the whole document.

In a cell with only one empty paragraph, the first Mod-A selects every cell of the table, because there is no content to select. A cell with two or more empty paragraphs has a range to select, so there the first Mod-A selects it as usual. With a cell selection of some cells, Mod-A also selects every cell. With a selection that starts outside the table, it selects the whole document.

Some content cannot be selected as text, such as a horizontal rule at the start or end of the cell, or a nested table at the end of the cell whose last cell is empty. Then the first Mod-A selects the cell itself, as a cell selection. In a table with only one cell, that cell selection is the whole table, and Delete would remove it. So there the first Mod-A selects the text it can, and the second selects the cell. When that only cell has no text at all, such as a cell with just a horizontal rule, the first Mod-A selects the cell.

In a table inside a cell of another table, the step after the inner table selects every cell of the outer table. Each further Mod-A goes out one table, and the one after the outermost table selects the whole document.

To make Mod-A in a cell select the whole document right away, extend `Table` and turn off its `Mod-a` shortcut. A shortcut that returns `false` passes the key on, so the editor's own select all runs:

```ts
import { Table, TableKit } from '@tiptap/extension-table'

const TableWithoutCellSelectAll = Table.extend({
  addKeyboardShortcuts() {
    return {
      ...this.parent?.(),
      'Mod-a': () => false,
    }
  },
})

const extensions = [
  // StarterKit and the rest of your extensions
  TableKit.configure({ table: false }),
  TableWithoutCellSelectAll,
]
```

`...this.parent?.()` keeps the other shortcuts of `Table`, such as Tab. `table: false` leaves the original `Table` out of TableKit, as [Use an extended node](../api-reference/table-kit.md#use-an-extended-node) explains.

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

## Clear cells

`clearCells()` empties the selected cells and keeps the cells themselves, so the table keeps its rows and columns. With the cursor in a cell, it empties that cell. With a cell selection, it empties every selected cell. With a text selection inside a cell, it empties the whole cell, not only the selected text.

```ts
editor.chain().focus().clearCells().run()
```

Each cleared cell holds one empty paragraph and keeps its attributes, such as alignment, column width and `colspan`. The cursor stays in its cell, and a cell selection stays selected. When the empty content of a custom cell has no place for a cursor, the cleared cell is selected as a cell selection instead.

With a cell selection, the user does the same from the keyboard with Backspace or Delete. When the selection holds every cell of the table, the two keys delete the table instead. With the cursor or a text selection in a cell, the keys delete text as usual.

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

### clearCells()

Empties the selected cells, or the cell of the cursor, and keeps the cells with their attributes. Takes no arguments. Returns `false` outside a table, and when every selected cell already holds only the empty content a new cell gets, which is an empty paragraph with the default schema.
