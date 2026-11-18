# Select and merge cells

The user selects a rectangle of whole cells by dragging across them. A merge turns the selected cells into one cell that spans several columns or rows, and a split turns a merged cell back into single cells.

Drag across two or more cells and click Merge cells. Then put the cursor in the merged cell and click Split cell.

- Select and merge cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableMergeCells)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example). They run each command in a chain, `editor.chain().focus().mergeCells().run()`, which first puts the cursor back into the editor, as a toolbar button needs. To disable a button while its command cannot run, ask `editor.can()`, such as `editor.can().mergeCells()`.

## Select cells

A cell selection holds whole cells that form a rectangle, unlike a text selection, which holds a range of text. The user makes one in any of these ways:

- **Dragging** from one cell into another.
- **Shift-click** in a second cell while the cursor is in a cell.
- **Shift and an arrow key** at the edge of a cell, which extends the selection into the next cell.
- **Triple-click** in a cell, which selects that one cell.

The editor gives each selected cell the class `selectedCell`. A selection is visible only when your CSS styles that class. This rule draws a tint over each selected cell. `.tiptap` is the class of the editor element, and the cells need `position: relative`, as in the stylesheet of [Style tables](../appearance/style.md#a-starting-stylesheet):

```css
.tiptap .selectedCell::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(59, 130, 246, 0.15);
  pointer-events: none;
}
```

Commands act on the whole cell selection: `mergeCells()` merges it, `setCellAttribute()` sets an attribute on every selected cell, and `addRowAfter()` adds a row below all selected rows.

A right-click inside a selection of several cells keeps the selection, so a context menu your app opens on right-click acts on all of them. Since Tiptap 3.31.4.

## Merge cells

`mergeCells()` merges the selected cells into one cell:

```ts
editor.chain().focus().mergeCells().run()
```

The merged cell is the top-left cell of the selection, and it gets the content of the other cells after its own, leaving out empty cells. Its `colspan` attribute stores how many columns it spans, and `rowspan` how many rows.

`mergeCells()` returns `false` and changes nothing when the selection is not a cell selection of two or more cells. It also returns `false` when the selection covers only part of a merged cell, such as one of the two columns it spans, because the result would not be a rectangle. The user then selects a larger rectangle that holds the whole merged cell.

`mergeOrSplit()` merges when it can and splits otherwise, for a single button that does both:

```ts
editor.chain().focus().mergeOrSplit().run()
```

## Split a merged cell

`splitCell()` splits the merged cell the cursor is in back into single cells, one per column and row it spanned:

```ts
editor.chain().focus().splitCell().run()
```

The content stays in the top-left cell, and the new cells are empty. `splitCell()` returns `false` when the cell is not merged, because an ordinary cell has nothing to split. It also returns `false` when more than one cell is selected.

## Select the whole table

A node selection selects a whole block as one thing, such as when your code calls `editor.commands.setNodeSelection(pos)` with the position of a table. `findParentNode()` in [Select cells from code](#select-cells-from-code) gives that position as `table.pos`. By default, the editor turns a node selection of a table into a cell selection of all its cells. To keep the table selected as one node, for example to drag it or to show a menu for the table, set the Table option `allowTableNodeSelection` to `true`:

```ts
TableKit.configure({
  table: { allowTableNodeSelection: true },
})
```

## Select cells from code

`setCellSelection()` selects the cells from `anchorCell` to `headCell`. Both are document positions right before a cell. This example selects every cell of the table the cursor is in:

```ts
import { findParentNode } from '@tiptap/core'

const table = findParentNode(node => node.type.name === 'table')(editor.state.selection)

if (table) {
  const cellPositions = []

  table.node.descendants((node, pos) => {
    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
      cellPositions.push(table.start + pos)
      return false
    }
  })

  editor.commands.setCellSelection({
    anchorCell: cellPositions[0],
    headCell: cellPositions[cellPositions.length - 1],
  })
}
```

The example works in three steps:

- **`findParentNode()`** finds the table around the selection. It returns the table node as `table.node`, the position right before the table as `table.pos`, and the position where its content starts as `table.start`.
- **`table.node.descendants()`** visits the rows and cells of the table. `pos` counts from the start of the table's content, so `table.start + pos` is the position in the document. `tableCell` is the node name of an ordinary cell and `tableHeader` of a header cell. Returning `false` skips the content of a cell, which holds no further cells.
- **`setCellSelection()`** selects from the first cell to the last, which covers the whole table.

Without `headCell`, `setCellSelection()` selects the one cell at `anchorCell`.

## Commands

Each command returns `true` when it ran and `false` when it could not run.

### mergeCells()

Merges the selected cells into one cell.

```ts
editor.commands.mergeCells()
```

Takes no arguments. Returns `false` when the selection is not a cell selection of two or more cells, or when it cuts through a merged cell.

### splitCell()

Splits a merged cell into single cells.

```ts
editor.commands.splitCell()
```

Takes no arguments. Returns `false` when the cell is not merged, and when more than one cell is selected.

### mergeOrSplit()

Merges the selected cells, or splits the merged cell when there is nothing to merge.

```ts
editor.commands.mergeOrSplit()
```

Takes no arguments. Returns `false` when neither a merge nor a split is possible.

### setCellSelection()

Selects the cells in the rectangle from one cell to another.

```ts
editor.commands.setCellSelection({ anchorCell, headCell })
```

`anchorCell` and `headCell` stand for cell positions, such as the ones [Select cells from code](#select-cells-from-code) collects.

| Argument     | Type     | Description                                                                |
| ------------ | -------- | -------------------------------------------------------------------------- |
| `anchorCell` | `number` | The position right before the cell where the selection starts              |
| `headCell`   | `number` | The position right before the cell where it ends. Defaults to `anchorCell` |

Returns `true`. Unlike the other commands, it does not return `false` for a wrong position: it throws a `RangeError` when a position does not point right before a cell.
