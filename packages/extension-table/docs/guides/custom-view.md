---
description: Draw a table with your own view class to add elements around it, or render it as plain HTML.
---

# Custom table view

The `View` option sets the class that draws a table in the editor. Extend `TableView` to add a class, a toolbar or other elements around a table, or set `View: null` to draw the table as plain HTML.

## Extend TableView

The default `TableView` draws a `<div class="tableWrapper">` with the `<table>` in it. It draws the wrapper in the editor whether or not columns are resizable.

The view also keeps the table's `<colgroup>` and width in step with the column widths. The wrapper lets `overflow-x: auto` scroll a table that is wider than the editor.

To change what the editor draws around a table, extend `TableView` and pass the constructor arguments on with `super()`. In the subclass, `this.dom` is the wrapper element and `this.table` is the `<table>`. This view adds a class to the wrapper:

```ts
import { TableKit, TableView } from '@tiptap/extension-table'
import type { TableViewOptions } from '@tiptap/extension-table'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { EditorView } from '@tiptap/pm/view'

class ReportTableView extends TableView {
  constructor(
    node: ProseMirrorNode,
    cellMinWidth: number,
    view: EditorView,
    HTMLAttributes: Record<string, any>,
    options: TableViewOptions,
  ) {
    super(node, cellMinWidth, view, HTMLAttributes, options)
    this.dom.classList.add('report-table-wrapper')
  }
}

TableKit.configure({
  table: { View: ReportTableView },
})
```

[Install tables](../install.md#complete-example) has the complete editor around `TableKit.configure()`. The Table extension creates the view once for each table and passes these arguments:

| Argument         | Description                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node`           | The table node.                                                                                                                                                    |
| `cellMinWidth`   | The `cellMinWidth` option of Table.                                                                                                                                |
| `view`           | The editor view, which finds positions in the document and dispatches changes.                                                                                     |
| `HTMLAttributes` | The attributes of the `<table>`, from the `HTMLAttributes` option and the attributes of the table node. Its `style` includes the table's cell padding and borders. |
| `options`        | The `defaultCellMinWidth` option of Table, and a function `TableView` uses to update the `<table>` without creating it again. You only pass it on.                 |

Pass all five arguments on. Without `options`, the editor creates the view again each time an attribute of the table changes, such as its cell padding or its width in percent, and the elements you added are lost.

## Add controls next to the table

Add controls to `this.dom`, not to `this.table`, because the `<table>` holds the rows the user edits. Elements you add to `this.dom` stay while the user edits the table and when its attributes change. They exist in the editor only, so `getHTML()` does not contain them.

This view adds a toolbar after each table, with a button that deletes that table:

```ts
class TableViewWithToolbar extends TableView {
  toolbar: HTMLDivElement

  constructor(
    node: ProseMirrorNode,
    cellMinWidth: number,
    view: EditorView,
    HTMLAttributes: Record<string, any>,
    options: TableViewOptions,
  ) {
    super(node, cellMinWidth, view, HTMLAttributes, options)
    this.toolbar = this.dom.appendChild(document.createElement('div'))
    this.toolbar.className = 'table-toolbar'
    this.toolbar.contentEditable = 'false'

    const button = this.toolbar.appendChild(document.createElement('button'))
    button.type = 'button'
    button.textContent = 'Delete table'
    button.addEventListener('click', () => {
      const tablePos = view.posAtDOM(this.dom, 0) - 1

      editor.commands.command(({ tr }) => {
        tr.delete(tablePos, tablePos + this.node.nodeSize)
        return true
      })
    })
  }

  stopEvent(event: Event) {
    return event.target instanceof Node && this.toolbar.contains(event.target)
  }
}
```

The button reaches the editor through the `editor` constant, which exists by the time the user clicks. `view.posAtDOM(this.dom, 0)` returns the position inside the table, before its first row, so the table starts one position earlier. `TableView` keeps `this.node` up to date as the user edits the table.

`contentEditable = 'false'` keeps the cursor out of the toolbar. The editor calls `stopEvent()` for each event inside the view, and returning `true` leaves clicks and key presses in the toolbar to your buttons.

## Follow the attributes of the table

The constructor runs once for each table, so a view that reads `node.attrs` there misses later changes. Override `update()`, which the editor calls each time the table changes. This method in the view class marks tables that are as wide as the editor:

```ts
update(node: ProseMirrorNode) {
  const updated = super.update(node)

  if (updated) {
    this.dom.classList.toggle('full-width-table', node.attrs.relativeWidth === 100)
  }

  return updated
}
```

Set the class in the constructor too, because the editor does not call `update()` when it creates the view. `super.update()` returns `false` when the view cannot show the node, and the editor then creates another view.

## Turn the view off

With `View: null`, the editor draws each table as the same HTML that `getHTML()` returns. That HTML has no wrapper unless the Table option `renderWrapper` is `true`.

```ts
TableKit.configure({
  table: { View: null, renderWrapper: true },
})
```
