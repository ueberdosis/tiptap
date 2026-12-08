# Cell attributes

Cell attributes store how a cell looks, such as its text alignment, in the document. Cells and header cells come with `align`, and you add your own by extending the cell node.

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

The examples run on the `editor` of the [complete example](../install.md#complete-example). Each command runs in a chain that starts with `focus()`, which puts the cursor back into the editor, as a toolbar button needs.

## Align text in a cell

`align` aligns the text in a cell. It is `'left'`, `'center'`, `'right'` or `null`, which is the default and leaves the alignment to your CSS. Set it with `setCellAttribute()`:

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

The cell renders the value as an inline `text-align` style, so it shows in `getHTML()` without a stylesheet. Any other value renders nothing.

When the editor reads HTML, it takes the alignment from a `text-align` style on the cell, or from the older `align` attribute, and the style wins.

With the Markdown extension, the alignment of a column in a Markdown table becomes the `align` of its cells, and the other way around.

To show which alignment the cell of the cursor has, such as for a pressed button, ask `isActive()`. Use `'tableHeader'` for header cells:

```ts
editor.isActive('tableCell', { align: 'center' })
```

## Set an attribute on several cells

`setCellAttribute(name, value)` sets one attribute on the cell of the cursor, or on every selected cell when the user has selected several. Passing `null` removes the value.

The attribute has to exist on the cell node. Cells have `align`, `colspan`, `rowspan` and `colwidth`, plus the ones you add.

Do not set `colspan` and `rowspan` yourself, because [`mergeCells()`](./merge-and-split.md#merge-cells) moves the other cells too.

`setCellAttribute()` returns `false` outside a table, and when the cell already has the value.

So a button that asks `editor.can().setCellAttribute('align', 'right')` is disabled while the cell is right-aligned.

For a cell selection, the command only checks one cell: the one at the later of the two ends of the selection, which is the cell where the user started or stopped dragging. When that cell already has the value, the command returns `false` and changes no cell, even when other selected cells have a different value.

## Add your own attribute

To store something the cell node does not have, such as a vertical alignment, extend `TableCell` with the attribute and use your node in place of the original. `...this.parent?.()` keeps the attributes `TableCell` already has.

This cell keeps its value in a `data-valign` attribute and shows it with an inline style:

```ts
import { TableCell, TableKit } from '@tiptap/extension-table'

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      verticalAlign: {
        default: null,
        parseHTML: element => element.getAttribute('data-valign'),
        renderHTML: attributes =>
          attributes.verticalAlign
            ? {
                'data-valign': attributes.verticalAlign,
                style: `vertical-align: ${attributes.verticalAlign}`,
              }
            : {},
      },
    }
  },
})

// In the extensions of the editor:
// [StarterKit, TableKit.configure({ tableCell: false }), CustomTableCell]

editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()
```

`tableCell: false` leaves the original node out of [TableKit](../api-reference/table-kit.md#use-an-extended-node), so the editor has only yours.

Header cells are a node of their own. To align them too, extend `TableHeader` the same way and set `tableHeader: false`. The data attribute is part of your code, not of the table extension. [Extend an existing extension](/editor/extensions/custom-extensions/extend-existing#attributes) explains `addAttributes()`.

## Attributes on the table

An attribute that belongs to the whole table, such as striped rows, goes on the `Table` node. Extend `Table` the same way, and set the attribute with `updateAttributes()` while the cursor is in the table:

```ts
import { Table } from '@tiptap/extension-table'

const CustomTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      striped: {
        default: false,
        parseHTML: element => element.hasAttribute('data-striped'),
        renderHTML: attributes => (attributes.striped ? { 'data-striped': 'true' } : {}),
      },
    }
  },
})

// TableKit.configure({ table: false }) and CustomTable in the extensions

editor.chain().focus().updateAttributes('table', { striped: true }).run()
```

The table then renders with `data-striped`, which your CSS can select. `.tiptap` is the class of the editor element:

```css
.tiptap table[data-striped] tr:nth-child(even) td {
  background-color: #f9fafb;
}
```

## Commands

The command runs on the cell of the cursor, or on every selected cell.

### setCellAttribute()

`setCellAttribute()` sets one attribute, as [Set an attribute on several cells](#set-an-attribute-on-several-cells) shows.

| Argument | Type     | Description                                                    |
| -------- | -------- | -------------------------------------------------------------- |
| `name`   | `string` | The name of a cell attribute, such as `align` or one you added |
| `value`  | `any`    | The new value, or `null` to remove it                          |

Returns `false` outside a table, and when the cell already has that value. For a cell selection, that cell is the one at the later end of the selection, and the other selected cells then stay unchanged.
