---
description: Every keyboard shortcut of the table extension, what it does, and how to turn one off.
---

# Keyboard shortcuts

These keys work while the cursor is in a table. Mod is Cmd on macOS and Ctrl on other systems.

| Shortcut                  | What it does                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Tab                       | Moves to the next cell and selects its content. In the last cell, adds a row and moves there                 |
| Shift-Tab                 | Moves to the previous cell and selects its content                                                           |
| Arrow keys                | Move the cursor. At the edge of a cell, they move it to the next cell in that direction, or out of the table |
| Shift and an arrow key    | Selects the cell and the next one, when the cursor is at the edge of the cell                                |
| Mod-A                     | Selects more with each press. See [Select all](#select-all)                                                  |
| Backspace, Delete         | Empties the selected cells, or deletes the table when every cell is selected                                 |
| Mod-Backspace, Mod-Delete | The same as Backspace and Delete                                                                             |

Tab does not leave the table. The user leaves it with the arrow keys, up from the first row or down from the last.

To move between cells from code, see [Move between cells](../rows-and-columns/add-and-delete.md#move-between-cells).

## Select all

Each press of Mod-A selects more: first the content of the cell, then every cell of the table, then the whole document. In an empty cell, the first press selects every cell of the table.

## Turn a shortcut off

To turn a shortcut off, extend `Table`, keep the others with `this.parent?.()`, and return `false` for the one you do not want. The key then does what it does in the rest of the editor. This example makes Mod-A select the whole document at once:

```ts
import { Table, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const CustomTable = Table.extend({
  addKeyboardShortcuts() {
    return {
      ...this.parent?.(),
      'Mod-a': () => false,
    }
  },
})

const extensions = [StarterKit, TableKit.configure({ table: false }), CustomTable]
```

With Tab and Shift-Tab turned off in the same way, the two keys move the focus out of the editor.

The keys are named `Tab`, `Shift-Tab`, `Mod-a`, `Backspace`, `Mod-Backspace`, `Delete` and `Mod-Delete`.
