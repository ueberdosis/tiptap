---
description: Install the table package, add TableKit to your editor, and style the table so it shows borders.
steps: true
---

# Install tables

Install the table package, add `TableKit` to your editor, and give the table a stylesheet. At the end, a button in your editor inserts a working table.

## Install

`@tiptap/extension-table` is the table package. Its `TableKit` extension adds the four nodes a table is made of, so it is the one extension you register.

1. **Install the package.** Run:

   ```bash
   npm install @tiptap/extension-table
   ```

   A project without a Tiptap editor yet also needs the editor packages the complete example uses:

   ```bash
   npm install @tiptap/core @tiptap/pm @tiptap/starter-kit
   ```

2. **Register the extension.** Add `TableKit` to the extensions of your editor, as in the [complete example](#complete-example).
3. **Add a stylesheet.** Write CSS for the table, or start with the one in the complete example. The extension ships none, so without it a table has no borders.

## Complete example

This editor has StarterKit for paragraphs and other text, `TableKit` for tables with columns the user can resize, and a button that inserts a table with a header row. `.editor` and `.insert-table` stand for the element the editor goes in and a button in your page.

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'
import './tables.css'

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit.configure({ table: { resizable: true } })],
  content: '<p>Put the cursor here and insert a table.</p>',
})

document.querySelector('.insert-table')?.addEventListener('click', () => {
  editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
})
```

`tables.css` is a starter stylesheet. Save the CSS below as `tables.css` next to your script, or add it to the stylesheet your page already loads. It is short on purpose. Once you set [padding](./cells/padding.md) or [borders](./cells/borders.md) with commands, or cut off content with [`clipToRowHeight`](./size/clipped-content.md), use the complete stylesheet of [Style tables](./guides/style.md), which reads them. It draws the borders, pads the cells, shades the header cells and the cells the user selects, and shows the handle for resizing columns. Every selector starts with `.tiptap`, the class of the editor element.

```css
.tiptap table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
}

.tiptap td,
.tiptap th {
  border: 1px solid #d1d5db;
  padding: 6px 8px;
  position: relative;
  vertical-align: top;
}

.tiptap th {
  background-color: #f3f4f6;
  text-align: left;
}

.tiptap .selectedCell::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(59, 130, 246, 0.15);
  pointer-events: none;
}

.tiptap .column-resize-handle {
  position: absolute;
  top: 0;
  right: -2px;
  bottom: 0;
  width: 4px;
  background: #3b82f6;
}

.tiptap.resize-cursor {
  cursor: col-resize;
}
```

Cells need `position: relative`, because the selection tint and the resize handle are placed inside the cell. [Style tables](./guides/style.md) explains each rule.

## What you see

Clicking the button inserts a table of three rows and three columns, with header cells in the first row and the cursor in the first cell. Tab moves to the next cell, and Tab in the last cell adds a row. This demo runs the same editor:

- Install tables: [Demo](https://embed.tiptap.dev/preview/Nodes/TableInsert)

## Packages

| Package                   | Kind            | Version                                   |
| ------------------------- | --------------- | ----------------------------------------- |
| `@tiptap/extension-table` | Dependency      | The version of your other Tiptap packages |
| `@tiptap/core`            | Peer dependency | The same version                          |
| `@tiptap/pm`              | Peer dependency | The same version                          |

Table is not part of StarterKit, so you add `TableKit` next to it.

## Without StarterKit

StarterKit includes the `Gapcursor` extension, which lets the user put the cursor before or after a table that is the first or last block of the document. An editor without StarterKit adds `Gapcursor` next to `TableKit`, together with the nodes it needs instead of StarterKit:

```bash
npm install @tiptap/extension-document @tiptap/extension-paragraph @tiptap/extension-text @tiptap/extensions
```

```ts
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'

const extensions = [Document, Paragraph, Text, Gapcursor, TableKit]
```

## Next steps

These pages cover the usual next tasks.

- [Add and delete rows and columns](./rows-and-columns/add-and-delete.md): build the buttons that change the shape of a table.
- [Table and column widths](./size/widths.md): let the user resize columns.
- [Build a table toolbar](./guides/toolbar.md): enable and disable buttons with the cursor.
