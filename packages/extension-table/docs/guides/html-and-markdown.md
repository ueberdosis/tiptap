---
description: Save tables as JSON, HTML or Markdown, load them again, and repair a table that arrives broken.
---

# Tables in JSON, HTML and Markdown

Save a table as JSON, HTML or Markdown, and load it into an editor again. JSON and HTML keep the table's sizes and cell settings, and Markdown keeps its text and column alignment.

## JSON

To store a document with tables, save what `getJSON()` returns. To load it again, pass the saved object to `setContent()`, or as the `content` option when you create the editor.

```js
const json = editor.getJSON()

editor.commands.setContent(json)
```

In the `content` of the stored document, a table looks like this. It has a header row, a row that is at least 48 pixels tall, and a last row with one cell across both columns:

```json
{
  "type": "table",
  "content": [
    {
      "type": "tableRow",
      "content": [
        {
          "type": "tableHeader",
          "attrs": { "colwidth": [180] },
          "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Plan" }] }]
        },
        {
          "type": "tableHeader",
          "attrs": { "colwidth": [120], "align": "right" },
          "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Price" }] }]
        }
      ]
    },
    {
      "type": "tableRow",
      "attrs": { "rowHeight": { "rule": "atLeast", "value": 48 } },
      "content": [
        {
          "type": "tableCell",
          "attrs": { "colwidth": [180] },
          "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Team" }] }]
        },
        {
          "type": "tableCell",
          "attrs": { "colwidth": [120], "align": "right", "backgroundColor": "#fef3c7" },
          "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "$49" }] }]
        }
      ]
    },
    {
      "type": "tableRow",
      "content": [
        {
          "type": "tableCell",
          "attrs": { "colspan": 2, "colwidth": [180, 120] },
          "content": [
            { "type": "paragraph", "content": [{ "type": "text", "text": "Prices exclude tax" }] }
          ]
        }
      ]
    }
  ]
}
```

The example leaves out attributes at their default, and you can do the same when you generate a table. `getJSON()` writes them all, such as `"rowspan": 1` and `"verticalAlign": null`.

These attributes hold the sizes:

| Attribute       | Node  | Value                                                                                                                                                    |
| --------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colwidth`      | Cell  | A list with the width in pixels of each column the cell covers, or `null`. With a `relativeWidth`, the numbers are shares of the table width, not pixels |
| `rowHeight`     | Row   | A rule and a height in pixels, or `null`. [Row heights](../size/heights.md) lists the rules                                                              |
| `relativeWidth` | Table | The [width in percent](../size/widths.md#width-in-percent) of its container, such as `60`, or `null`                                                     |

## HTML

To get HTML, call `getHTML()`. To load HTML, pass the string to `setContent()`, or as the `content` option when you create the editor.

```js
const html = editor.getHTML()

editor.commands.setContent(html)
```

The editor reads any HTML with `<table>`, `<tr>`, `<th>` and `<td>` elements. For column widths it uses the `colwidth` attribute of a cell or the `width` attribute of a `<col>`, such as `<col width="180">`. A width on a `<td>` or in the `style` of a `<col>` is not read.

The editor also reads the `height` of a `<tr>` as a minimum height, or as an exact one when Word marks it as exact. A width in percent on the `<table>` is kept, and a width in pixels is ignored.

Borders and padding from other apps are lost, so a table pasted from Word gets the ones of your stylesheet.

### Table wrapper

To wrap each table in `<div class="tableWrapper">` in the saved HTML, set the table option `renderWrapper`. By default the editor shows every table in that wrapper already, so the option only changes the HTML you save or copy.

```js
import { TableKit } from '@tiptap/extension-table'

TableKit.configure({
  table: { renderWrapper: true },
})
```

## HTML on a server

To convert between HTML and stored JSON in Node, install `@tiptap/html` and `happy-dom`, and pass the extensions of your editor. `getHTML()` and HTML as `content` work only in a browser:

```js
import { TableKit } from '@tiptap/extension-table'
import { generateHTML, generateJSON } from '@tiptap/html/server'
import StarterKit from '@tiptap/starter-kit'

const extensions = [StarterKit, TableKit]

const json = generateJSON('<table><tr><th>Plan</th><th>Price</th></tr></table>', extensions)
const html = generateHTML(json, extensions)
```

## Markdown

Markdown needs the `@tiptap/markdown` package. Add its `Markdown` extension to the editor, call `getMarkdown()` to save, and pass `contentType: 'markdown'` to load Markdown.

```js
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'
import { Markdown } from '@tiptap/markdown'

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit, Markdown],
  content: '| Name | Role |\n| :--- | ---: |\n| Ada | Engineer |',
  contentType: 'markdown',
})

const markdown = editor.getMarkdown()
```

A Markdown table has a header row and one line per row, so saving changes some content:

- **Header row.** When the first row has a header cell, the whole row becomes the header. Otherwise an empty header row is added above it. Header cells in other rows become ordinary cells.
- **Alignment.** A column takes the alignment of the first cell in it that has one.
- **Line breaks.** Paragraphs and line breaks in a cell become `<br>`. In a browser, loading turns them back into line breaks. Without `DOMParser`, such as on a server, `<br>` stays text.
- **Merged cells.** A cell with a `colspan` or `rowspan` becomes one cell without a span, so the cells after it move left.
- **Left out.** Everything Markdown has no syntax for, such as text color, cell color, vertical alignment, borders, padding, widths and heights.

## Repair a broken table

A table is broken when its rows cover different numbers of columns, or a cell's `colspan` or `rowspan` reaches past the end of the table.

The editor repairs a table after each change to it. Content you pass as `content` at creation stays broken until the user changes the table. An editor on a server does not repair tables on its own.

To repair every table at once, call `fixTables()` right after you create the editor. It adds the missing cells and shortens the spans, so no text is lost:

```js
editor.commands.fixTables()
```

On a server, create the editor with the JSON from [`generateJSON()`](#html-on-a-server), because it cannot load HTML there.
