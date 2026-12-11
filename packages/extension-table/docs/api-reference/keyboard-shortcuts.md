---
description: The keyboard shortcuts of the Table extension for moving between cells, selecting all and deleting a table.
---

# Keyboard shortcuts

The Table extension adds shortcuts for moving between cells, selecting all and deleting a table. They work while the cursor is in a table.

| Shortcut                  | What it does                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Tab                       | Moves to the next cell and selects its content. In the last cell, adds a row and moves into its first cell. |
| Shift-Tab                 | Moves to the previous cell.                                                                                 |
| Mod-A                     | Selects the content of the cell, then every cell of the table, then the document.                           |
| Backspace, Delete         | Deletes the table when every cell of it is selected.                                                        |
| Mod-Backspace, Mod-Delete | Do the same as Backspace and Delete.                                                                        |

Mod is Cmd on macOS and Ctrl on other systems.

Tab lets the key pass on when the cursor is not in a table. It does the same in the last cell when no row can be added.

## Select all

Mod-A widens the selection one step each time the user presses it:

1. The content of the cell, as a text selection. When a text selection cannot hold all of it, such as a horizontal rule at an edge of the cell, the cell itself as a cell selection.
2. Every cell of the table, as a cell selection.
3. The whole document.

In an empty cell, or with a cell selection of some cells, the first Mod-A selects every cell of the table.

A text selection that starts outside the table, or that runs from one cell into another, goes straight to the whole document. So does a cell selection that already covers every row and column. When the two cells are in a table nested in a cell of another table, Mod-A first selects the content of that outer cell.

In a table nested in a cell of another table, a cell selection of the whole inner table goes on to every cell of the outer table. Mod-A goes out one table per press, and selects the whole document after the outermost one.

## Delete a table

Backspace and Delete delete the table only when the user selected every cell of it. With some cells selected, the keys do what they do everywhere else and clear the selected cells. Cells of a nested table do not count.

## Turn a shortcut off

A shortcut that returns `false` passes the key on, so the editor's own behavior runs. To turn one off, extend Table, keep the others with `this.parent?.()` and override the one you want. This example makes Mod-A select the whole document at once:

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

const extensions = [TableKit.configure({ table: false }), TableWithoutCellSelectAll]
```

`table: false` leaves the original Table out of TableKit, so the extended one takes its place, as [TableKit](./table-kit.md) explains. `addKeyboardShortcuts()` is where an extension defines its shortcuts, and its keys are written as `Mod-a`.

The keys you can override are `Tab`, `Shift-Tab`, `Mod-a`, `Backspace`, `Mod-Backspace`, `Delete` and `Mod-Delete`.
