---
description: Install the Table extension and add a table to a Tiptap editor.
steps: true
---

# Install tables

Add tables to your Tiptap editor. At the end, a button inserts a table whose columns the user can resize.

## Install

`@tiptap/extension-table` holds everything for tables, also the commands. It is not part of StarterKit.

1. **Install the package.** Run:

   ```bash
   npm install @tiptap/extension-table
   ```

   A project without a Tiptap editor also needs these:

   ```bash
   npm install @tiptap/core @tiptap/pm @tiptap/starter-kit
   ```

2. **Register `TableKit`.** Add it to the `extensions` of your editor. It brings the table, row, cell and header cell nodes.
3. **Add a stylesheet.** The extension ships no CSS, so without one a new table is only blank space. Start with the one in the complete example.

## Complete example

This editor has a button that inserts a table. To try it in a new project, run `npm create vite@latest tables -- --template vanilla-ts`, install the packages in the folder it creates, and replace three files.

`index.html`:

```html
<button id="insert-table">Insert table</button>
<div id="editor"></div>
<script type="module" src="/src/main.ts"></script>
```

`src/main.ts`:

```ts
import './style.css'

import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, TableKit.configure({ table: { resizable: true } })],
  content: '<p>Click the button to insert a table.</p>',
})

document.querySelector('#insert-table')!.addEventListener('click', () => {
  editor.chain().focus().insertTable().run()
})
```

`src/style.css`, the starter stylesheet. It draws the borders, the header cells, the selected cells and the handle for resizing columns, and lets a wide table scroll sideways:

```css
.tiptap table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
}

.tiptap td,
.tiptap th {
  position: relative;
  min-width: 1em;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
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
  bottom: -2px;
  width: 4px;
  background-color: #3b82f6;
  pointer-events: none;
}

.tiptap.resize-cursor {
  cursor: col-resize;
}

.tiptap .tableWrapper {
  overflow-x: auto;
}
```

A click on the button inserts a table of three rows and three columns with a header row, and the user can drag the column borders. This demo inserts tables the same way, without the dragging:

- Install tables: [Demo](https://embed.tiptap.dev/preview/Nodes/TableInsert)

Once you set [padding](./cells/padding.md) or [borders](./cells/borders.md) with commands, use the [complete stylesheet](./guides/style.md#complete-stylesheet), which shows them.

## Without StarterKit

StarterKit includes `Gapcursor`, which lets the user put the cursor before or after a table at the start or end of the document. In an editor without StarterKit, install `@tiptap/extensions` and add it next to `TableKit`:

```ts
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'

const extensions = [Document, Paragraph, Text, Gapcursor, TableKit]
```

## Next steps

- [Add and delete rows and columns](./rows-and-columns/add-and-delete.md) from your own buttons.
- [Build a table toolbar](./guides/toolbar.md) that follows the cursor.
- [Style tables](./guides/style.md) to match your app.
