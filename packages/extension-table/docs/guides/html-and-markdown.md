---
description: Save tables as JSON, HTML or Markdown, load them again, and repair a table that arrives broken.
---

# Tables in JSON, HTML and Markdown

You can save a table as JSON, HTML or Markdown and load it into an editor again. JSON and HTML keep the table's sizes and cell settings, and Markdown keeps its text and column alignment.

## Save a table as JSON

To store a document with tables, save what `getJSON()` returns. To load it again, pass the saved object to `setContent()`, or as the `content` option when you create the editor.

```js
const json = editor.getJSON()

editor.commands.setContent(json)
```

## Save a table as HTML

To get HTML, call `getHTML()`. To load HTML, pass the string to `setContent()`, or as the `content` option when you create the editor.

```js
const html = editor.getHTML()

editor.commands.setContent(html)
```

The editor reads any HTML with `<table>`, `<tr>`, `<th>` and `<td>` elements. For column widths it uses the `colwidth` attribute of a cell or the `width` attribute of a `<col>`, such as `<col width="180">`. A `style` on a `<col>` is not read.

### Wrap tables in a div

To wrap each table in `<div class="tableWrapper">` in the saved HTML, set the table option `renderWrapper`. By default the editor shows every table in that wrapper already, so the option only changes the HTML you save.

```js
import { TableKit } from '@tiptap/extension-table'

TableKit.configure({
  table: { renderWrapper: true },
})
```

## Save a table as Markdown

Markdown needs the `@tiptap/markdown` package. Add its `Markdown` extension to the editor, call `getMarkdown()` to save, and pass `contentType: 'markdown'` to load Markdown.

```js
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'
import { Markdown } from '@tiptap/markdown'

const editor = new Editor({
  extensions: [StarterKit, TableKit, Markdown],
  content: '| Name | Role |\n| :--- | ---: |\n| Ada | Engineer |',
  contentType: 'markdown',
})

const markdown = editor.getMarkdown()
```

A Markdown table has a header row and one line per row, so saving changes some content:

- **Header row.** Only the first row keeps its header cells. Header cells in other rows become ordinary cells, and a table without header cells gets an empty header row above it.
- **Alignment.** A column takes the alignment of the first cell in it that has one.
- **Line breaks.** Paragraphs and line breaks in a cell become `<br>`. In a browser, loading turns them back into line breaks. Without `DOMParser`, such as on a server, `<br>` stays text.
- **Merged cells.** A cell with a `colspan` or `rowspan` becomes one ordinary cell, so the cells after it move left.
- **Left out.** Everything Markdown has no syntax for, such as text color, cell color, vertical alignment, borders, padding, widths and heights.

## Repair a broken table

A table is broken when its rows cover different numbers of columns, or a cell's `colspan` or `rowspan` reaches past the end of the table.

The editor repairs a table after each change to it. Content you pass as `content` at creation stays broken until the user changes the table. An editor that is never shown, such as one on a server, does not repair tables on its own.

To repair every table at once, call `fixTables()`. It adds the missing cells and shortens the spans, so no text is lost. `html` stands for the HTML you load:

```js
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  extensions: [StarterKit, TableKit],
  content: html,
})

editor.commands.fixTables()
```
