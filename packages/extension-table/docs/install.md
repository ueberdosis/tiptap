# Install tables

Install the table package, add TableKit to your editor and give the table a stylesheet. At the end of this page, a button in your editor inserts a working table.

## Install

Tables come in the package `@tiptap/extension-table`. Its `TableKit` extension adds the four nodes a table is made of, so it is the one extension you register. To add tables to an editor:

1. Install the package:

   ```bash
   npm install @tiptap/extension-table
   ```

   A project without a Tiptap editor yet also needs the editor packages the complete example uses:

   ```bash
   npm install @tiptap/core @tiptap/pm @tiptap/starter-kit
   ```

2. Add `TableKit` to the extensions of your editor, as in the [complete example](#complete-example).
3. Add CSS for the table, such as the stylesheet in the complete example. The extension ships none, so without it a table has no borders.

## Complete example

This editor has StarterKit for paragraphs and other text, TableKit for tables, and a button that inserts a table with a header row. `.editor` and `.insert-table` stand for the element the editor goes in and a button in your page.

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'
import './tables.css'

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit],
  content: '<p>Put the cursor here and insert a table.</p>',
})

document.querySelector('.insert-table').addEventListener('click', () => {
  editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
})
```

`tables.css` draws the borders, the header cells, the cells the user selects, and a scrollbar for a table wider than the editor. [Style tables](./appearance/style.md) explains each rule and adds the ones for resizable columns.

```css
.tiptap table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  margin: 0;
}

.tiptap td,
.tiptap th {
  border: 1px solid #d1d5db;
  box-sizing: border-box;
  min-width: 1em;
  padding: 6px 8px;
  position: relative;
  vertical-align: top;
}

.tiptap th {
  background-color: #f3f4f6;
  font-weight: bold;
  text-align: left;
}

.tiptap .selectedCell::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(59, 130, 246, 0.15);
  pointer-events: none;
}

.tiptap .tableWrapper {
  margin: 1.5rem 0;
  overflow-x: auto;
}
```

## What you see

Clicking the button inserts a table of three rows and three columns, with header cells in the first row and the cursor in the first cell. Tab moves to the next cell, and Tab in the last cell adds a row. This demo runs the same editor:

- Install tables: [Demo](https://embed.tiptap.dev/preview/Nodes/TableInsert)

## Packages

| Package                   | Kind            | Version                                   |
| ------------------------- | --------------- | ----------------------------------------- |
| `@tiptap/extension-table` | Dependency      | The version of your other Tiptap packages |
| `@tiptap/core`            | Peer dependency | The same version                          |
| `@tiptap/pm`              | Peer dependency | The same version                          |

## Without StarterKit

When a table is the first or last block of the document, the user can still put the cursor before or after it, because StarterKit includes the `Gapcursor` extension. An editor without StarterKit adds it next to TableKit, together with the nodes it has instead of StarterKit:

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

- [Rows and columns](./structure/rows-and-columns.md): build the buttons that add and delete rows and columns.
- [Column widths](./appearance/column-widths.md): let the user resize columns.
- [TableKit](./api-reference/table-kit.md): configure the table nodes, or replace one with your own version.
