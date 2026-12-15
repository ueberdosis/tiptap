---
description: Build a toolbar for tables with buttons that are disabled, pressed or hidden at the right time.
---

# Build a table toolbar

Give your users buttons to add rows, delete columns and change cells. The toolbar shows only in a table, and a button is disabled while its command cannot run.

The demo on [Tables](../README.md) has a complete toolbar. The examples here build on the editor from [Install tables](../install.md#complete-example).

## Call a command

Run a command from the click handler of a button such as `<button id="add-row">Add row</button>`:

```ts
const addRowButton = document.querySelector<HTMLButtonElement>('#add-row')!

addRowButton.addEventListener('click', () => {
  editor.chain().focus().addRowAfter().run()
})
```

`focus()` returns the focus to the editor, so the user can keep typing. [Table](../api-reference/table.md#commands) lists the other commands.

## Disable a button

To find out whether a command can run, call it on `editor.can()`. Check again after each transaction, which is any change of the content or the selection:

```ts tab="Vanilla"
function updateToolbar() {
  addRowButton.disabled = !editor.can().addRowAfter()
}

editor.on('transaction', updateToolbar)
updateToolbar()
```

```tsx tab="React"
import type { Editor } from '@tiptap/react'
import { useEditorState } from '@tiptap/react'

export function TableToolbar({ editor }: { editor: Editor }) {
  const { canAddRow } = useEditorState({
    editor,
    selector: ({ editor }) => ({ canAddRow: editor.can().addRowAfter() }),
  })

  return (
    <button disabled={!canAddRow} onClick={() => editor.chain().focus().addRowAfter().run()}>
      Add row
    </button>
  )
}
```

The button is disabled while the cursor is outside a table. `deleteRow()` and `deleteColumn()` need [one more check](#delete-rows-and-columns).

The checks in the next sections go to the same place, `updateToolbar()` or the `selector`.

## Show a button as pressed

To show which alignment the cell with the cursor has, ask `isActive()` for the attribute. `alignCenterButton` stands for your button:

```ts
alignCenterButton.setAttribute('aria-pressed', String(editor.isActive({ align: 'center' })))
```

For a button that calls `toggleHeaderRow()`, check whether the first row holds only header cells:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

function hasHeaderRow() {
  if (!isInTable(editor.state)) {
    return false
  }

  const firstRow = selectedRect(editor.state).table.child(0)

  return firstRow.children.every(cell => cell.type.name === 'tableHeader')
}
```

## Use the row or column with the cursor

Commands such as `duplicateRow()` and `sortByColumn()` need the index of a row or column. `selectedRect()` returns it, counted from 0, as `top` for the row and `left` for the column. This function duplicates the row with the cursor:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

function duplicateRow() {
  // Outside a table, selectedRect() throws an error.
  if (!isInTable(editor.state)) {
    return
  }

  const { top } = selectedRect(editor.state)

  editor.chain().focus().duplicateRow({ index: top }).run()
}
```

Functions for other buttons are on the pages of their commands: [move the row with the cursor](../rows-and-columns/move-and-duplicate.md#move-the-row-with-the-cursor) and [sort by the column with the cursor](../rows-and-columns/sort.md#sort-button).

## Delete rows and columns

`deleteRow()` does nothing when all rows are selected, also in a table with only one row, and `can()` still returns `true`. Delete the table in that case:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

function deleteRows() {
  if (!isInTable(editor.state)) {
    return
  }

  const { top, bottom, map } = selectedRect(editor.state)

  if (bottom - top === map.height) {
    editor.chain().focus().deleteTable().run()
  } else {
    editor.chain().focus().deleteRow().run()
  }
}
```

For `deleteColumn()`, compare `right - left` with `map.width`.

## Show the toolbar only in a table

To hide a fixed toolbar outside tables, check `isActive('table')`. `toolbar` stands for the element around your buttons:

```ts
toolbar.hidden = !editor.isActive('table')
```

For a toolbar that floats above the table, use the [BubbleMenu](/editor/extensions/functionality/bubble-menu) extension. By default it opens only for selected text, next to the selection. `shouldShow` opens it for the cursor too, and `getReferencedVirtualElement` places it at the table.

In plain JavaScript, give `#table-toolbar` the style `visibility: hidden`, so it does not show before the first click into a table. When the editor is in a scrolling element, give that element `position: relative`, so the toolbar scrolls with the table:

```ts tab="Vanilla"
import { Editor, findParentNode } from '@tiptap/core'
import { BubbleMenu } from '@tiptap/extension-bubble-menu'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor: Editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [
    StarterKit,
    TableKit,
    BubbleMenu.configure({
      element: document.querySelector<HTMLElement>('#table-toolbar')!,
      shouldShow: ({ editor }) => editor.isActive('table'),
      getReferencedVirtualElement: () => {
        const table = findParentNode(node => node.type.name === 'table')(editor.state.selection)

        return table ? (editor.view.nodeDOM(table.pos) as HTMLElement) : null
      },
    }),
  ],
})
```

```tsx tab="React"
import type { Editor } from '@tiptap/react'
import { findParentNode } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'

import { TableToolbar } from './TableToolbar'

export function TableMenu({ editor }: { editor: Editor }) {
  return (
    <BubbleMenu
      editor={editor}
      shouldShow={({ editor }) => editor.isActive('table')}
      getReferencedVirtualElement={() => {
        const table = findParentNode(node => node.type.name === 'table')(editor.state.selection)

        return table ? (editor.view.nodeDOM(table.pos) as HTMLElement) : null
      }}
    >
      <TableToolbar editor={editor} />
    </BubbleMenu>
  )
}
```
