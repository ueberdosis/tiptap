# Keyboard shortcuts

The Table extension adds shortcuts for moving between cells and deleting a table. They work while the cursor is in a table.

| Shortcut                  | What it does                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Tab                       | Moves to the next cell and selects its content. In the last cell, adds a row and moves into its first cell. |
| Shift-Tab                 | Moves to the previous cell.                                                                                 |
| Backspace, Delete         | Deletes the table when every cell of it is selected.                                                        |
| Mod-Backspace, Mod-Delete | Do the same as Backspace and Delete.                                                                        |

Mod is Cmd on macOS and Ctrl on other systems.

Tab lets the key pass on when the cursor is not in a table. It does the same in the last cell when no row can be added.

Mod-A is not a table shortcut. In a table, it selects the whole document, as it does everywhere in the editor.

## Delete a table

Backspace and Delete delete the table only when the user selected every cell of it. With some cells selected, the keys do what they do everywhere else and clear the selected cells. Cells of a nested table do not count.

## Turn a shortcut off

A shortcut that returns `false` passes the key on, so the editor's own behavior runs. To turn one off, extend Table, keep the others with `this.parent?.()` and override the one you want. This example makes Backspace and Delete clear the selected cells, also when every cell of the table is selected:

```ts
import { Table, TableKit } from '@tiptap/extension-table'

const TableThatKeepsItself = Table.extend({
  addKeyboardShortcuts() {
    return {
      ...this.parent?.(),
      Backspace: () => false,
      Delete: () => false,
    }
  },
})

const extensions = [TableKit.configure({ table: false }), TableThatKeepsItself]
```

`table: false` leaves the original Table out of TableKit, so the extended one takes its place, as [TableKit](./table-kit.md) explains. `addKeyboardShortcuts()` is where an extension defines its shortcuts.

The keys you can override are `Tab`, `Shift-Tab`, `Backspace`, `Mod-Backspace`, `Delete` and `Mod-Delete`.
