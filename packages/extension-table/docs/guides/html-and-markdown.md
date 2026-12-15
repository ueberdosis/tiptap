---
description: Save tables as JSON, HTML or Markdown, load them again, and repair a table that arrives broken.
---

# Tables in JSON, HTML and Markdown

You can save a table as JSON, HTML or Markdown and load it into an editor again. JSON and HTML keep the table's sizes and cell settings, and Markdown keeps its text and column alignment.

## Save a table as JSON

To store a document with tables, save what `getJSON()` returns. Pass the saved object as `content` to load it again. JSON keeps everything a table has, such as column widths, row heights and cell attributes.

```js
const json = editor.getJSON()

editor.commands.setContent(json)
```

## Save a table as HTML

To get HTML, call `getHTML()`. Pass an HTML string as `content` or to `setContent()` to load it. The HTML has a `<table>` with a `<colgroup>`, so a table keeps its column widths when you show it outside the editor.

```js
const html = editor.getHTML()

editor.commands.setContent(html)
```

The editor reads any HTML with `<table>`, `<tr>`, `<th>` and `<td>` elements. A pasted table is read the same way. Column widths come from a `colwidth` attribute on the cell or from the `width` of the `<col>`, so HTML from other tools keeps its widths. [Widths](../size/widths.md) and [Heights](../size/heights.md) explain how each size works.

### Wrap tables in a div

To wrap each table in `<div class="tableWrapper">` in the saved HTML, set `renderWrapper`. The wrapper helps when your page scrolls wide tables sideways.

With the default view the editor draws the wrapper itself, so this option only changes the HTML you save.

```js
TableKit.configure({
  table: { renderWrapper: true },
})
```

## Save a table as Markdown

Markdown needs the `@tiptap/markdown` package. Add its `Markdown` extension to the editor, call `getMarkdown()` to save, and pass `contentType: 'markdown'` to load Markdown.

```js
import { Markdown } from '@tiptap/markdown'

const editor = new Editor({
  extensions: [StarterKit, TableKit, Markdown],
  content: '| Name | Role |\n| :--- | ---: |\n| Ada | Engineer |',
  contentType: 'markdown',
})

const markdown = editor.getMarkdown()
```

A Markdown table has a header row and one line per row, so saving changes some content:

- **Header row.** A table with a header cell in its first row keeps it as the Markdown header row. Without one, Markdown gets an empty header row above the table.
- **Alignment.** A column takes the alignment of the first cell in it that sets one.
- **Line breaks.** Paragraphs and line breaks in a cell become `<br>`, and loading turns them back.
- **Merged cells.** A merged cell becomes one ordinary cell, so the cells after it move left.
- **Left out.** Column widths, row heights, the table width, colors, borders and padding are not saved.

## Repair a broken table

A table is broken when its rows cover different numbers of columns, or a merged cell reaches past the end of the table. The editor repairs a table after each change to it. Content you pass as `content` when you create the editor stays broken until the user changes the table. The same holds for an editor that is not mounted, such as a headless one.

To repair every table at once, call `fixTables()`. It adds the missing cells and shortens the spans, so no text is lost.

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

`html` stands for the HTML you load.

In a broken table, commands that select, move or duplicate a row or column do nothing.
