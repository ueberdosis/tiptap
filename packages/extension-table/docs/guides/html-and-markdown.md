---
description: Save, load, generate and convert documents with tables as JSON, HTML or Markdown.
---

# Tables in JSON, HTML and Markdown

Save a document with tables as JSON or HTML, and load it again without losing anything of a table. Markdown keeps only the text of the cells and some of the formatting.

## Save and load

Store what `getJSON()` or `getHTML()` returns, and pass it back as `content`:

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const saved = editor.getJSON()

const nextEditor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, TableKit],
  content: saved,
})
```

To show the HTML outside the editor, see [Saved HTML on another page](./style.md#saved-html-on-another-page).

## Load HTML from other apps

The editor reads any HTML with `<table>`, `<tr>`, `<th>` and `<td>`, also when the user pastes it. What it keeps depends on where the HTML has it:

- **Column widths** are kept from `<col width="120">`, but not from a width on a `<td>`, as Word writes it.
- **Row heights** are kept from the `height` of a `<tr>`, except for rows pasted into an existing table.
- **Colors and alignment** are kept from the `style` of a cell.
- **Borders and padding** are lost, so the table gets those of your stylesheet.

## Generate a table as JSON

A table holds rows, a row holds cells, and a cell holds blocks such as paragraphs. This code turns a list of products into a document with one table:

```ts
import type { JSONContent } from '@tiptap/core'

const products = [
  { name: 'Desk', price: '$320' },
  { name: 'Chair', price: '$180' },
]

const cell = (type: 'tableHeader' | 'tableCell', text: string): JSONContent => ({
  type,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
})

const doc: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [cell('tableHeader', 'Product'), cell('tableHeader', 'Price')],
        },
        ...products.map(({ name, price }) => ({
          type: 'tableRow',
          content: [cell('tableCell', name), cell('tableCell', price)],
        })),
      ],
    },
  ],
}
```

Empty and merged cells look like this:

- **Empty cells.** Give an empty cell the content `[{ type: 'paragraph' }]`, because a cell holds at least one block.
- **Merged cells.** Set `attrs: { colspan: 2 }` or `rowspan` on the cell, and leave out the cells it covers. All rows must cover the same number of columns.

You can leave out attributes at their default. The reference lists them for the [table](../api-reference/table.md#attributes), the [row](../api-reference/table-row.md#attributes) and the [cell](../api-reference/table-cell.md#attributes).

## Convert on a server

To turn JSON into HTML and back without an editor, install `@tiptap/html` and `happy-dom`, which it needs in Node.js:

```bash
npm install @tiptap/html happy-dom
```

On a server, an editor can read and write JSON, but not HTML. Use these functions instead, with the same extensions as in your editor. `doc` is the document as JSON:

```ts
import { TableKit } from '@tiptap/extension-table'
import { generateHTML, generateJSON } from '@tiptap/html/server'
import StarterKit from '@tiptap/starter-kit'

const extensions = [StarterKit, TableKit]

const html = generateHTML(doc, extensions)
const json = generateJSON(html, extensions)
```

## Let wide tables scroll

In the editor, a wrapper around each table lets a wide table scroll sideways. To get the same wrapper in `getHTML()` and `generateHTML()`, turn on `renderWrapper`:

```ts
TableKit.configure({ table: { renderWrapper: true } })
```

Then add this CSS to the page that shows the HTML:

```css
.tableWrapper {
  overflow-x: auto;
}
```

## Use Markdown

To read and write tables as Markdown, install `@tiptap/markdown` and add its `Markdown` extension:

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import { Markdown } from '@tiptap/markdown'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, TableKit, Markdown],
  content: '| Product | Price |\n| ------- | ----: |\n| Desk    |  $320 |',
  contentType: 'markdown',
})

const markdown = editor.getMarkdown()
```

> [!WARNING]
> **Markdown loses parts of a table.** Store the document as JSON or HTML, and use Markdown only for import and export.

| Part of the table                             | In Markdown                                                                                                             |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Text with bold, italic, links and inline code | Kept                                                                                                                    |
| Text alignment                                | One alignment per column                                                                                                |
| Several paragraphs in a cell                  | One paragraph with line breaks                                                                                          |
| Lists and headings in a cell                  | Plain text with the Markdown signs, such as `- Desk`                                                                    |
| Code blocks in a cell                         | Inline code with `<br>` as text between the lines                                                                       |
| Merged cells                                  | One cell, and the cells after it move to the left                                                                       |
| Header row                                    | Kept. A table without header cells gets an empty one, and a first row with some header cells becomes a whole header row |
| Header cells in other rows                    | Ordinary cells                                                                                                          |
| Widths, heights, colors, padding and borders  | Lost                                                                                                                    |

## Repair a broken table

A table is broken when its rows cover different numbers of columns, for example because a row lacks a cell. The editor loads such a table as it is and repairs it only when the user edits the table. To repair all tables right after loading, call `fixTables()`:

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('#editor')!,
  extensions: [StarterKit, TableKit],
  content: '<table><tr><td>Desk</td><td>$320</td></tr><tr><td>Chair</td></tr></table>',
  onCreate: ({ editor }) => {
    editor.commands.fixTables()
  },
})
```

The repair fills short rows with empty cells, mostly at the end of the row but sometimes at the start. So check that the content is still in the right column. Content you insert later, such as with `setContent()`, is repaired without this call. On a server, pass JSON as `content` and call `fixTables()` after creating the editor.
