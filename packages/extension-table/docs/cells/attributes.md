---
description: Store the alignment, background color, padding and borders of a cell in the document, or add your own cell attributes.
---

# Cell attributes

Cell attributes store how a cell looks, such as its text alignment or background color, in the document. Cells and header cells come with `align`, `verticalAlign`, `backgroundColor`, `padding` and `borders`, and you add your own by extending the cell node.

This demo sets the alignment and background color of cells:

- Cell attributes: [Demo](https://embed.tiptap.dev/preview/Nodes/TableCellAttributes)

The examples run on the `editor` of the [complete example](../install.md#complete-example). Each command runs in a chain that starts with `focus()`, which puts the cursor back into the editor, as a toolbar button needs.

## Align text in a cell

`align` aligns the text in a cell. It is `'left'`, `'center'`, `'right'` or `null`, which is the default and leaves the alignment to your CSS. Set it with `setCellAttribute()`:

```ts
editor.chain().focus().setCellAttribute('align', 'center').run()
```

The cell renders the value as an inline `text-align` style, so it shows in `getHTML()` without a stylesheet. Any other value renders nothing.

When the editor reads HTML, it takes the alignment from a `text-align` style on the cell, or from the older `align` attribute, and the style wins. With the Markdown extension, the alignment of a column in a Markdown table becomes the `align` of its cells, and the other way around.

To show which alignment the cell of the cursor has, such as for a pressed button, ask `isActive()`. Use `'tableHeader'` for header cells:

```ts
editor.isActive('tableCell', { align: 'center' })
```

## Align content vertically

`verticalAlign` places the content of a cell at the top, middle or bottom of its row. It is `'top'`, `'middle'`, `'bottom'` or `null`, which is the default and leaves it to your CSS:

```ts
editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()
```

The alignment shows only when the row is taller than the content, such as next to a cell with more text or in a row with a height.

The cell renders the value as an inline `vertical-align` style. When the editor reads HTML, it takes the value from that style, or from the older `valign` attribute that Word's clipboard uses. It reads `valign` also when the style holds another value, such as `baseline`. Word's `center` counts as `'middle'`.

A Markdown table has no vertical alignment, so the Markdown extension drops `verticalAlign`.

## Give a cell a background color

`backgroundColor` is a CSS color such as `'#fef3c7'` or `'rgb(254, 243, 199)'`, or `null`, the default, which leaves the color to your CSS. Set it with `setCellAttributes()`, and pass `null` to remove it:

```ts
editor.chain().focus().setCellAttributes({ backgroundColor: '#fef3c7' }).run()
editor.chain().focus().setCellAttributes({ backgroundColor: null }).run()
```

The cell renders the value as an inline `background-color` style, so it shows in `getHTML()` without a stylesheet. The command does not check that a string is a color. An empty value, or one with `;`, `{` or `}`, such as `'red; color: blue'`, renders nothing.

### The color in HTML

When the editor reads HTML, it takes the color from the cell's `style` and keeps it as written, so `#fde68a` stays a hex color. When the style sets the color more than once, the editor keeps the one a browser would show:

| The style has                     | The editor                                                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| A `background` shorthand          | Reads its color, such as `#fde68a` in `background: url(a.png) #fde68a`. A shorthand without a color clears the color |
| Several colors                    | Keeps the last one, or the last one marked `!important`                                                              |
| `!important`                      | Stores and renders the color without it, so a rule in your stylesheet marked `!important` can override it            |
| A value that is not a valid color | Skips it while another value is one                                                                                  |
| A comment with a `;` in it        | Ends the declaration at that `;`, unlike a browser, because the editor does not read CSS comments                    |

Outside a browser, such as with `generateJSON()` on a server, the DOM library may not know newer colors such as `oklch()`. The editor still keeps such a color when it is the only one, also inside a `background` shorthand. Next to a color the library knows, that color wins.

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

`setCellAttribute()` sets one attribute, and `setCellAttributes()` sets several in one undo step. Both act on the cell with the cursor, or on every selected cell:

```ts
editor.chain().focus().setCellAttribute('align', 'right').run()
editor.chain().focus().setCellAttributes({ align: 'center', backgroundColor: '#fef3c7' }).run()
```

Both return `false` when nothing would change, so `editor.can()` disables a button whose value the cell already has. Both skip a name the cell does not have, such as a misspelled `backgroundColour`.

They set these attributes, and other attributes have their own commands:

| Attribute                                                | Set with                                                  |
| -------------------------------------------------------- | --------------------------------------------------------- |
| `align`, `verticalAlign`, `backgroundColor` and your own | These two commands                                        |
| `padding`                                                | [`setCellPadding()`](./padding.md#setcellpadding)         |
| `borders`                                                | [`setCellBorders()`](./borders.md#setcellborders)         |
| `colspan`, `rowspan`, `colwidth`                         | [Merging](./merge-and-split.md) and resizing, not by hand |

### Reset an attribute

The two commands treat `null` differently, which matters for an attribute whose default is not `null`:

| Value                             | `setCellAttribute()`                | `setCellAttributes()`               |
| --------------------------------- | ----------------------------------- | ----------------------------------- |
| `null`                            | Stores `null`                       | Resets the attribute to its default |
| `null` for `colspan` or `rowspan` | Goes back to 1                      | Goes back to 1                      |
| `undefined`                       | Resets the attribute to its default | Resets the attribute to its default |

A required attribute has no default, so a reset leaves its value as it is. Both commands still set a new value for it.

## Add your own attribute

To store something the cell node does not have, such as the status of a task, extend `TableCell` with the attribute and use your node in place of the original. `...this.parent?.()` keeps the attributes `TableCell` already has.

This cell keeps its value in a `data-status` attribute, which your CSS can select:

```ts
import { TableCell, TableKit } from '@tiptap/extension-table'

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      status: {
        default: null,
        parseHTML: element => element.getAttribute('data-status'),
        renderHTML: attributes => (attributes.status ? { 'data-status': attributes.status } : {}),
      },
    }
  },
})

// In the extensions of the editor:
// [StarterKit, TableKit.configure({ tableCell: false }), CustomTableCell]

editor.chain().focus().setCellAttribute('status', 'done').run()
```

```css
.tiptap td[data-status='done'] {
  color: #6b7280;
  text-decoration: line-through;
}
```

`tableCell: false` leaves the original node out of [TableKit](../api-reference/table-kit.md#use-an-extended-node), so the editor has only yours.

Header cells are a node of their own. To give them the attribute too, extend `TableHeader` the same way and set `tableHeader: false`. The data attribute is part of your code, not of the table extension. [Extend an existing extension](/editor/extensions/custom-extensions/extend-existing#attributes) explains `addAttributes()`.

## Keep an attribute your app already defines

An app may define `verticalAlign` or `backgroundColor` itself, from a time before the table extension had them. Where it does that decides which definition counts:

| Your definition is in                   | What happens                                                                                                                                                                                                      |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addAttributes()` of your extended cell | Yours replaces the built-in one, because it comes after `...this.parent?.()`. Remove yours to use the built-in one, or keep it if it stores other values                                                          |
| `addGlobalAttributes()`                 | The built-in one takes precedence, because node attributes are registered after global ones. New cells start with its default, `null`. In HTML, a value it finds wins over yours. Both `renderHTML` functions run |

To keep a definition from `addGlobalAttributes()`, remove it there and move it into `addAttributes()` of your extended cell and header node:

```ts
const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: element => element.getAttribute('data-background-color'),
        renderHTML: attributes =>
          attributes.backgroundColor ? { 'data-background-color': attributes.backgroundColor } : {},
      },
    }
  },
})
```

Extend `TableHeader` the same way, and set `tableCell: false` and `tableHeader: false` in TableKit.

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

Both commands run on the cell of the cursor, or on every selected cell. They return `true` when a selected cell changed, and `false` in these cases:

- Outside a table.
- When the cells have none of the attributes you name.
- When every selected cell has these values already. Values are compared deeply, so setting the same `colwidth` array again returns `false`.

[Reset an attribute](#reset-an-attribute) explains what `null` and `undefined` do.

### setCellAttribute()

Sets one attribute. See [Set an attribute on several cells](#set-an-attribute-on-several-cells).

| Argument | Type     | Description                                                         |
| -------- | -------- | ------------------------------------------------------------------- |
| `name`   | `string` | The name of a cell attribute, such as `align` or one you added      |
| `value`  | `any`    | The new value. `null` is stored, except for `colspan` and `rowspan` |

### setCellAttributes()

Sets several attributes in one undo step.

| Argument     | Type                  | Description                                                                                            |
| ------------ | --------------------- | ------------------------------------------------------------------------------------------------------ |
| `attributes` | `Record<string, any>` | Attribute names with their new values. `null` resets a value to its default. Unknown names are skipped |
