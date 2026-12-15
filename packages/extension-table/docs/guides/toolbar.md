---
description: Build toolbar buttons for tables that call commands, disable themselves, show their state and act on the row or column with the cursor.
---

# Build a table toolbar

Build buttons that call table commands and follow the cursor, so a button is disabled where its command cannot run. The demo on the [overview](../README.md) has such a toolbar.

## Call a command

To run a command from a button, call `focus()` first, so the cursor returns to the editor:

```ts
document.querySelector('#add-row')!.addEventListener('click', () => {
  editor.chain().focus().addRowAfter().run()
})
```

## Disable a button

To disable a button when its command cannot run, ask `can()`. Ask once when you set up the toolbar, and again on every `transaction` event, which also fires when the cursor moves:

```ts tab="Vanilla"
const button = document.querySelector<HTMLButtonElement>('#add-row')!

function update() {
  button.disabled = !editor.can().addRowAfter()
}

update()
editor.on('transaction', update)
```

```tsx tab="React"
import type { Editor } from '@tiptap/react'
import { useEditorState } from '@tiptap/react'

export function AddRowButton({ editor }: { editor: Editor }) {
  const canAddRow = useEditorState({
    editor,
    selector: ({ editor }) => editor.can().addRowAfter(),
  })

  return (
    <button disabled={!canAddRow} onClick={() => editor.chain().focus().addRowAfter().run()}>
      Add row
    </button>
  )
}
```

## Show a button as pressed

To show a button as pressed, ask `isActive()` in the same `update()` function. Pass the name of a node, or the attribute and value that the button sets. Without a node name, it works in cells and header cells:

```ts
headerButton.classList.toggle('is-active', editor.isActive('tableHeader'))
centerButton.classList.toggle('is-active', editor.isActive({ align: 'center' }))
```

## Row or column with the cursor

A button that moves, copies or sorts needs the index of the row or column with the cursor. `selectedRect()` returns it as `top` for the row and `left` for the column. `bottom` and `right` are the indexes right after the selected cells. It throws outside a table, so check `isInTable()` first. This function moves the row down:

```ts
import { isInTable, selectedRect } from '@tiptap/pm/tables'

function moveRowDown() {
  if (!isInTable(editor.state)) {
    return false
  }

  const { top, bottom } = selectedRect(editor.state)

  return editor.chain().focus().moveRow({ from: top, to: bottom }).run()
}
```

To move the row up, pass `to: top - 1`.

## Delete buttons

When every row is selected, `deleteRow()` does nothing, but `can().deleteRow()` still returns `true`. To disable the button there, compare the selected rows with the size of the table:

```ts
function canDeleteRow() {
  if (!isInTable(editor.state)) {
    return false
  }

  const { top, bottom, map } = selectedRect(editor.state)

  return bottom - top < map.height
}
```

For `deleteColumn()`, compare `right - left` with `map.width`. A button for `deleteTable()` removes the table itself.

## Floating menu

To show a menu only while the cursor is in a table, use the `BubbleMenu` component with `shouldShow`. By default the menu follows the text selection. To keep it attached to the table, return the table's DOM element from `getReferencedVirtualElement`:

```tsx
import type { Editor } from '@tiptap/core'
import { findParentNode } from '@tiptap/core'
import { BubbleMenu } from '@tiptap/react/menus'

function getTableElement(editor: Editor): HTMLElement | null {
  const table = findParentNode(node => node.type.name === 'table')(editor.state.selection)
  const dom = table ? editor.view.nodeDOM(table.pos) : null

  return dom instanceof HTMLElement ? dom : null
}

export function TableMenu({ editor }: { editor: Editor }) {
  return (
    <BubbleMenu
      editor={editor}
      shouldShow={({ editor }) => editor.isActive('table')}
      getReferencedVirtualElement={() => getTableElement(editor)}
    >
      <button onClick={() => editor.chain().focus().addRowAfter().run()}>Add row</button>
    </BubbleMenu>
  )
}
```

If the editor is in a scrolling element, give that element `position: relative`, so the menu scrolls with the table.

In vanilla JavaScript, pass the same two options to the `BubbleMenu` extension of `@tiptap/extension-bubble-menu`, together with the `element` that holds your menu.
