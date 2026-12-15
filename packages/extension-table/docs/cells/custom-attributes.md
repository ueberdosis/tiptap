---
description: Store your own attribute on table cells, drop a background color from pasted HTML and keep an attribute your app already defines.
---

# Custom cell attributes

Store your own attribute on a table cell, or drop the background color from pasted HTML. Both work by extending the cell node.

## Add an attribute

To store more on a cell, such as a status, extend `TableCell` with the attribute and leave the original cell out of `TableKit`, the extension that registers the table nodes. Spread `this.parent?.()` to keep the attributes the cell already has:

```ts
import { TableCell, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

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

const extensions = [StarterKit, TableKit.configure({ tableCell: false }), CustomTableCell]
```

The cell now writes `<td data-status="done">` and reads the attribute back from HTML. To set it, call `setCellAttribute('status', 'done')`.

Header cells are a node of their own, so they have the attribute only when you extend `TableHeader` the same way and set `tableHeader: false`.

## Drop pasted colors

HTML pasted from Word or Google Docs carries cell colors in its `style`, and the editor keeps them. To drop them, give `backgroundColor` a `parseHTML` that returns `null`, on the cell and on the header:

```js
import { TableCell, TableHeader, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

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

const extensions = [
  StarterKit,
  TableKit.configure({ tableCell: false, tableHeader: false }),
  CustomTableCell,
  CustomTableHeader,
]
```

A color set with a command still shows. HTML you saved with `getHTML()` loads through the same `parseHTML` and loses its color too, so save the document as JSON.

## Attributes you already define

If your app defines `backgroundColor` or `verticalAlign` itself with `addGlobalAttributes()`, both definitions read and write HTML. Cells then start with `null` instead of your default, and a color in the cell's `style` wins over the one in your own format, such as `data-background-color`.

To use only your definition, remove it from `addGlobalAttributes()` and put it into `addAttributes()` of an extended cell and header, as [Add an attribute](#add-an-attribute) shows. Your definition then replaces the built-in one.
