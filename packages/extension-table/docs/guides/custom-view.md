---
description: Change how tables render in the editor, such as with a button next to each table.
---

# Custom table view

Put your own buttons, elements and classes around each table in the editor. To do so, extend `TableView`, the class that renders a table, and pass your class to the `View` option.

What a custom view adds shows only in the editor. It is not part of the document or of `getHTML()`.

## Add a button to each table

This view puts a button below each table, which adds a row at the end of that table:

```ts
import type { TiptapEditorHTMLElement } from '@tiptap/core'
import { TableKit, TableView } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

class TableWithButton extends TableView {
  private button = document.createElement('button')

  constructor(...args: ConstructorParameters<typeof TableView>) {
    super(...args)

    const view = args[2]!

    this.button.type = 'button'
    this.button.textContent = 'Add row'
    // Keeps the cursor out of the button.
    this.button.contentEditable = 'false'

    this.button.addEventListener('click', () => {
      const { editor } = view.dom as TiptapEditorHTMLElement
      const pos = view.posAtDOM(this.contentDOM, 0)
      const lastRow = this.node.childCount - 1

      editor?.chain().focus().selectRow({ index: lastRow, pos }).addRowAfter().goToNextCell().run()
    })

    this.dom.append(this.button)
  }

  // Leaves clicks and keys on the button to the button.
  stopEvent(event: Event) {
    return event.target === this.button
  }
}

const extensions = [StarterKit, TableKit.configure({ table: { View: TableWithButton } })]
```

`TableView` gives your class these properties:

| Property     | What it holds                                              |
| ------------ | ---------------------------------------------------------- |
| `dom`        | The wrapper around the table, `<div class="tableWrapper">` |
| `table`      | The `<table>` element                                      |
| `contentDOM` | The `<tbody>` element, which holds the rows                |
| `node`       | The table node, with its attributes in `node.attrs`        |

The user can click the button while the cursor is in another table. So the example first selects the last row of this table, with `pos`, a document position in the table. Then it adds a row and puts the cursor into it.

## Add a class to the wrapper

For a fixed class, call `this.dom.classList.add('my-table')` in the constructor.

To make a class follow an attribute of the table, set it in `update()` too, which runs after each change of the table. This view marks tables that are as wide as the editor:

```ts
import { TableView } from '@tiptap/extension-table'
import type { Node } from '@tiptap/pm/model'

class TableWithClass extends TableView {
  constructor(...args: ConstructorParameters<typeof TableView>) {
    super(...args)
    this.updateClass()
  }

  update(node: Node) {
    if (!super.update(node)) {
      return false
    }

    this.updateClass()

    return true
  }

  updateClass() {
    this.dom.classList.toggle('is-full-width', this.node.attrs.relativeWidth === 100)
  }
}
```

Pass all constructor arguments on to `super()`, as both examples do. With only the first four, the editor builds the view again when a table attribute changes, and your elements lose their state.

## Render tables without the wrapper

To render a plain `<table>` in the editor, set `View` to `null`:

```ts
TableKit.configure({ table: { View: null } })
```

Use this only in a read-only editor. Without a view, the `<col>` elements that hold the column widths do not update when the user adds or deletes a column. A wide table also does not scroll sideways, because the wrapper does that.

For the wrapper in the saved HTML, see [Tables in JSON, HTML and Markdown](./html-and-markdown.md#let-wide-tables-scroll).
