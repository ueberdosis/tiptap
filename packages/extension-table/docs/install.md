---
description: Install the Table extension, style it and insert the first table from a button.
steps: true
---

# Install tables

Add tables to a Tiptap editor, with a button that inserts one. If you have no editor yet, start with the [complete example](#complete-example).

1. **Install the package.** In a project that already has Tiptap, run:

   ```bash
   npm install @tiptap/extension-table
   ```

2. **Add `TableKit` to your editor.** It contains the nodes for the table, its rows and its cells. With `resizable`, the user can drag the column borders:

   ```ts
   import { Editor } from '@tiptap/core'
   import { TableKit } from '@tiptap/extension-table'
   import StarterKit from '@tiptap/starter-kit'

   const editor = new Editor({
     element: document.querySelector('#editor')!,
     extensions: [StarterKit, TableKit.configure({ table: { resizable: true } })],
   })
   ```

   In React, pass the same extensions to `useEditor()`.

3. **Add a stylesheet.** The extension ships no CSS, so a table has no borders until you add some. Copy the `.tiptap` rules from the [complete example](#complete-example).

4. **Insert a table.** Call this from a button:

   ```ts
   editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run()
   ```

## Complete example

To run the example in a new project, create one with Vite and install Tiptap:

```bash
npm create vite@latest tables -- --template vanilla-ts
cd tables
npm install @tiptap/core @tiptap/pm @tiptap/starter-kit @tiptap/extension-table
```

Replace the `<body>` of `index.html`, and everything in `src/main.ts` and `src/style.css`, with these three blocks in this order. The last one is the starter stylesheet:

```html title="index.html"
<body>
  <button id="insert-table" type="button">Insert table</button>
  <div id="editor"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
```

```ts title="src/main.ts"
import './style.css'

import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, TableKit.configure({ table: { resizable: true } })],
  content: '<p>Click at the end of this line, then insert a table.</p>',
})

document.querySelector('#insert-table')!.addEventListener('click', () => {
  editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run()
})
```

```css title="src/style.css"
.tiptap table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  margin: 0;
}

.tiptap td,
.tiptap th {
  box-sizing: border-box;
  min-width: 1em;
  position: relative;
  vertical-align: top;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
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
  margin: 1.5rem 0;
  overflow-x: auto;
}
```

Start the project with `npm run dev` and click the button. A table with a gray header row appears, and a blue line shows on a column border when you point at it.

To try a table without your own project, use this demo:

- Install tables: [Demo](https://embed.tiptap.dev/preview/Nodes/TableInsert)

## Without StarterKit

In an editor without StarterKit, add `Gapcursor` next to `TableKit`. It lets the user put the cursor before or after a table where there is no paragraph. Install it together with the nodes the editor needs:

```bash
npm install @tiptap/extension-document @tiptap/extension-paragraph @tiptap/extension-text @tiptap/extensions
```

Then pass them to the editor:

```ts
import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
})
```

## Next steps

- [Build a table toolbar](./guides/toolbar.md) with buttons for rows, columns and cells
- [Style tables](./guides/style.md) with your own colors, padding and borders
- [Load and save tables](./guides/html-and-markdown.md) as JSON, HTML or Markdown
