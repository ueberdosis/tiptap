---
description: Extend TableView to put your own controls next to each table, add a class to its wrapper, follow its attributes, or render a plain table.
---

# Custom table view

Put a button next to every table, or give the element around it a class, by extending `TableView`. That is the class that draws each table in the editor, as a wrapper `<div>` with the `<table>` in it.

## Extend TableView

To use your own view, subclass `TableView` and set it as the `View` option. Pass all five arguments of the constructor to `super()`. Without `options`, each change of a table attribute creates the view again and removes what you added. This view adds a class to the wrapper:

```ts
import { Editor } from '@tiptap/core'
import { TableKit, TableView } from '@tiptap/extension-table'
import type { TableViewOptions } from '@tiptap/extension-table'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { EditorView } from '@tiptap/pm/view'
import StarterKit from '@tiptap/starter-kit'

class ReportTableView extends TableView {
  constructor(
    node: ProseMirrorNode,
    cellMinWidth: number,
    view: EditorView,
    HTMLAttributes: Record<string, any> = {},
    options: TableViewOptions = {},
  ) {
    super(node, cellMinWidth, view, HTMLAttributes, options)

    this.dom.classList.add('report-table-wrapper')
  }
}

const editor = new Editor({
  extensions: [StarterKit, TableKit.configure({ table: { View: ReportTableView } })],
})
```

For a class on the `<table>` itself, you need no view: set [`HTMLAttributes`](./style.md#classes-and-attributes).

## Add controls

To add a button next to each table, put it in `this.dom`, the wrapper, beside the table. Set `contentEditable` to `'false'` so the cursor cannot enter it, and return `true` from `stopEvent()` for its events, so the editor leaves clicks to your button.

The cursor can be in another table when the user clicks. So pass the position of this table as `pos`, which `view.posAtDOM(this.dom, 0)` returns. This button sorts its table by the first column:

```ts
class SortableTableView extends TableView {
  private controls = document.createElement('div')

  constructor(
    node: ProseMirrorNode,
    cellMinWidth: number,
    view: EditorView,
    HTMLAttributes: Record<string, any> = {},
    options: TableViewOptions = {},
  ) {
    super(node, cellMinWidth, view, HTMLAttributes, options)

    const button = document.createElement('button')

    button.textContent = 'Sort A to Z'
    button.addEventListener('click', () => {
      const pos = view.posAtDOM(this.dom, 0)

      editor.commands.sortByColumn({ index: 0, pos })
    })

    this.controls.contentEditable = 'false'
    this.controls.append(button)
    this.dom.prepend(this.controls)
  }

  stopEvent(event: Event) {
    return event.target instanceof Node && this.controls.contains(event.target)
  }
}
```

`editor` is the editor you create with `View: SortableTableView`. Controls like this exist only in the editor, not in `getHTML()`.

## Follow the table's attributes

To react when an attribute of the table changes, override `update()`. The editor does not call it when it creates the view, so set the first state in the constructor too:

```ts
class FluidTableView extends TableView {
  update(node: ProseMirrorNode) {
    if (!super.update(node)) return false

    this.dom.toggleAttribute('data-fluid', node.attrs.relativeWidth !== null)

    return true
  }
}
```

## Turn the view off

To render a plain `<table>` without the view, set `View` to `null`. The editor then draws the HTML that `getHTML()` returns, which has a wrapper only with [`renderWrapper`](./html-and-markdown.md#table-wrapper):

```ts
TableKit.configure({ table: { View: null } })
```
