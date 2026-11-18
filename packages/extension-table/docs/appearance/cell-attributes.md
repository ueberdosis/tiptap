# Cell attributes

Cell attributes store how a cell looks, such as its text alignment, in the document. Cells come with an `align` attribute, and you add your own, such as a background color, by extending the cell node.

Select a few cells and click Align center or Yellow background. Hide borders sets an attribute on the whole table.

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example). They run each command in a chain, `editor.chain().focus().setCellAttribute('align', 'center').run()`, which first puts the cursor back into the editor, as a toolbar button needs.

## Align text in a cell

Cells and header cells have an `align` attribute, which aligns the text in the cell. It is `'left'`, `'center'`, `'right'` or `null`, the default, which leaves the alignment to your CSS. Set it with `setCellAttribute()`:

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

The cell renders the value as an inline `text-align` style, so it shows in `getHTML()` without a stylesheet. When the editor reads HTML, it takes the alignment from a `text-align` style on the cell, or from the older `align` attribute. With the Markdown extension, `@tiptap/markdown`, the alignment of a column in a Markdown table becomes the `align` of its cells, and the `align` of the cells is written back to Markdown. See [Markdown](../api-reference/table.md#markdown). The `align` attribute exists since Tiptap 3.22.0.

To show which alignment the cell of the cursor has, such as for a pressed button, ask `isActive()`:

```ts
editor.isActive('tableCell', { align: 'center' })
```

Use `'tableHeader'` instead of `'tableCell'` for header cells.

## Set an attribute

`setCellAttribute(name, value)` sets an attribute on the cell of the cursor. When the user has [selected several cells](../structure/select-and-merge-cells.md#select-cells), it sets the attribute on every selected cell:

```ts
editor.chain().focus().setCellAttribute('align', 'right').run()
```

To remove a value, set the attribute to `null`, or to the default of the attribute. The command returns `false` outside a table, and when the cell already has that value. So a button that asks `editor.can().setCellAttribute('align', 'right')` is disabled while the cell is right-aligned. For a cell selection, the command compares the value of the cell where the selection started.

The attribute must exist on the cell node. `align`, `colspan`, `rowspan` and `colwidth` exist by default. Change `colspan` and `rowspan` with [`mergeCells()`](../structure/select-and-merge-cells.md#merge-cells) instead, because setting them alone does not move the other cells.

## Add your own attribute

To store something the cell node does not have, such as a background color, extend TableCell with the attribute and register your node in place of the original. This cell keeps its color in a `data-background-color` attribute and shows it with an inline style:

```ts
import { Editor } from '@tiptap/core'
import { TableCell, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: element => element.getAttribute('data-background-color'),
        renderHTML: attributes =>
          attributes.backgroundColor
            ? {
                'data-background-color': attributes.backgroundColor,
                style: `background-color: ${attributes.backgroundColor}`,
              }
            : {},
      },
    }
  },
})

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit.configure({ tableCell: false }), CustomTableCell],
})

editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
```

`...this.parent?.()` keeps the attributes TableCell already has, such as `align` and `colwidth`. `tableCell: false` leaves the original node out of [TableKit](../api-reference/table-kit.md#use-an-extended-node), so the editor has only yours. Header cells are a node of their own: to color them too, extend TableHeader the same way and set `tableHeader: false`. [Extend an existing extension](/editor/extensions/custom-extensions/extend-existing#attributes) explains `addAttributes()`.

## Attributes on the table

An attribute that belongs to the whole table, such as a table without borders, goes on the Table node. Extend Table the same way, and set the attribute with `updateAttributes()` while the cursor is in the table:

```ts
import { Editor } from '@tiptap/core'
import { Table, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const CustomTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      noBorder: {
        default: false,
        parseHTML: element => element.hasAttribute('data-no-border'),
        renderHTML: attributes => (attributes.noBorder ? { 'data-no-border': 'true' } : {}),
      },
    }
  },
})

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit.configure({ table: false }), CustomTable],
})

editor.chain().focus().updateAttributes('table', { noBorder: true }).run()
```

The table then renders with `data-no-border`, which your CSS selects to hide the borders. `.tiptap` is the class of the editor element:

```css
.tiptap table[data-no-border] td,
.tiptap table[data-no-border] th {
  border: none;
}
```

## Commands

### setCellAttribute()

Sets an attribute on the cell of the cursor, or on every selected cell.

```ts
editor.commands.setCellAttribute('align', 'center')
```

| Argument | Type     | Description                                                    |
| -------- | -------- | -------------------------------------------------------------- |
| `name`   | `string` | The name of a cell attribute, such as `align` or one you added |
| `value`  | `any`    | The new value, or `null` to remove it                          |

Returns `false` outside a table, and when the cell already has that value.
