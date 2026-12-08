# Cell attributes

Cell attributes store how a cell looks, such as its text alignment or background color, in the document. Cells and header cells come with `align` and `backgroundColor`, and you add your own by extending the cell node.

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

## Give a cell a background color

`backgroundColor` is a CSS color such as `'#fef3c7'` or `'rgb(254, 243, 199)'`, or `null`, the default, which leaves the color to your CSS. Set it with `setCellAttributes()`, and pass `null` to remove it:

```ts
editor.chain().focus().setCellAttributes({ backgroundColor: '#fef3c7' }).run()
editor.chain().focus().setCellAttributes({ backgroundColor: null }).run()
```

The cell renders the value as an inline `background-color` style, so it shows in `getHTML()` without a stylesheet. The editor reads the color from that style too and keeps it as written, so `#fde68a` stays a hex color. It also reads the color of a `background` shorthand, such as `#fde68a` in `background: url(a.png) #fde68a`, because the shorthand sets the color too. A shorthand without a color clears it. When the style has `background-color` or `background` more than once, the editor keeps the value a browser would show, except that it does not read CSS comments, so a `;` inside a comment ends the declaration. A value marked `!important` wins over one that is not, and a later value wins over an earlier one. The editor keeps the value without `!important` and renders it without it, so a rule in your stylesheet marked `!important` can override it. A value that is not a valid color is skipped while another value is one. Outside a browser, such as with `generateJSON()` on a server, the DOM library may not know newer colors such as `oklch()`. A single value it does not know is still kept, also inside a `background` shorthand, but next to a color it knows, that color wins.

An empty value, or one with `;`, `{` or `}`, such as `'red; color: blue'`, renders nothing. Any other string goes into the style as it is, without a check that it is a color.

If your app defines `backgroundColor` with `addGlobalAttributes()`, the built-in attribute now takes precedence on import, because node attributes are registered after global ones. Its `parseHTML` decides the value, and both `renderHTML` functions run. To keep your definition, remove it from `addGlobalAttributes()` and move it into `addAttributes()` of your extended cell and header node, after `...this.parent?.()`:

```ts
const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: element => element.getAttribute('data-background-color'),
        renderHTML: attributes =>
          attributes.backgroundColor
            ? { 'data-background-color': attributes.backgroundColor }
            : {},
      },
    }
  },
})
```

Extend `TableHeader` the same way, and set `tableCell: false` and `tableHeader: false` in TableKit.

## Ignore a value in pasted HTML

HTML pasted from Word, Google Docs or a web page can carry a cell's background color in its `style`, and the editor keeps it. To drop it, extend `TableCell` and `TableHeader` and give the attribute a `parseHTML` that returns `null`. A color set with a command still renders:

```ts
import { TableCell, TableHeader } from '@tiptap/extension-table'

const CustomTableCell = TableCell.extend({
  addAttributes() {
    const attributes = this.parent?.() ?? {}

    return {
      ...attributes,
      backgroundColor: { ...attributes.backgroundColor, parseHTML: () => null },
    }
  },
})

const CustomTableHeader = TableHeader.extend({
  addAttributes() {
    const attributes = this.parent?.() ?? {}

    return {
      ...attributes,
      backgroundColor: { ...attributes.backgroundColor, parseHTML: () => null },
    }
  },
})

// In the extensions of the editor:
// [StarterKit, TableKit.configure({ tableCell: false, tableHeader: false }), CustomTableCell, CustomTableHeader]
```

`tableCell: false` and `tableHeader: false` leave the original nodes out of [TableKit](../api-reference/table-kit.md#use-an-extended-node), so the editor has only yours. Override `align` or `colwidth` the same way to drop them from HTML.

HTML you saved with `getHTML()` loads through the same `parseHTML`, so it loses the color too. Save the document as JSON if you need both.

## Set an attribute on several cells

`setCellAttribute()` sets one attribute and `setCellAttributes()` several in one undo step. Both act on the cell with the cursor, or on every selected cell. In `setCellAttributes()`, `null` resets a value to the default of the attribute. `setCellAttribute()` stores `null` as it is, so an attribute whose default is something else can hold `null`. In both, `colspan` and `rowspan` go back to 1 for `null`. Arrays such as `colwidth` are compared by their content:

```ts
editor.chain().focus().setCellAttribute('align', 'right').run()
editor.chain().focus().setCellAttributes({ align: 'center', backgroundColor: '#fef3c7' }).run()
```

| Attribute                               | Set with                                                  |
| --------------------------------------- | --------------------------------------------------------- |
| `align`, `backgroundColor` and your own | These two commands                                        |
| `colspan`, `rowspan`, `colwidth`        | [Merging](./merge-and-split.md) and resizing, not by hand |

Both commands return `false` outside a table and when nothing would change, so `editor.can()` disables a button whose value the cell already has. Both skip a name the cell does not have, such as a misspelled `backgroundColour`.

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

Both commands run on the cell of the cursor, or on every selected cell.

### setCellAttribute()

`setCellAttribute()` sets one attribute, as [Set an attribute on several cells](#set-an-attribute-on-several-cells) shows.

| Argument | Type     | Description                                                         |
| -------- | -------- | ------------------------------------------------------------------- |
| `name`   | `string` | The name of a cell attribute, such as `align` or one you added      |
| `value`  | `any`    | The new value. `null` is stored, except for `colspan` and `rowspan` |

`null` is stored as the value, except for `colspan` and `rowspan`, which go back to 1. `undefined` resets an attribute to its default. A required attribute has no default, so a reset leaves its value as it is. A new value for a required attribute is still set.

Returns `true` when a selected cell changed. It returns `false` outside a table, when the cells do not define an attribute with that name, and when every selected cell already has that value. Values are compared deeply, so setting the same `colwidth` array again returns `false`.

### setCellAttributes()

Sets several attributes in one undo step.

| Argument     | Type                  | Description                                                                                                                                                                                    |
| ------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `attributes` | `Record<string, any>` | Attribute names with their new values. `null` or `undefined` resets a value to its default, such as 1 for `colspan`. Unknown names are skipped. A reset of a required attribute, which has no default, is skipped, but a new value is set |

Returns `false` outside a table, and when every selected cell already has all of these values.
