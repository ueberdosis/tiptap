# Tables in HTML and Markdown

A table is stored in `getJSON()` and `getHTML()` with its column widths as attributes, and Markdown keeps the text with the inline formatting Markdown can express, the header row and the alignment.

## What getJSON() stores

The width of a column is stored on its cells in `colwidth`, an array of pixel widths with one entry for each column the cell spans. A cell across two columns has two entries, such as `[180, 120]`, and a cell without a stored width has `null`. This cell is 180 pixels wide:

```json
{
  "type": "tableCell",
  "attrs": {
    "colspan": 1,
    "rowspan": 1,
    "colwidth": [180],
    "align": null,
    "backgroundColor": null,
    "verticalAlign": null
  },
  "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Design" }] }]
}
```

[Table and column widths](../size/widths.md) explains how the widths change the table.

## Widths in HTML

In `getHTML()`, a cell with a stored width has a `colwidth` attribute, and the table has a `<colgroup>` with one `<col>` per column:

```html
<table style="width: 300px;">
  <colgroup>
    <col style="width: 180px;" />
    <col style="width: 120px;" />
  </colgroup>
  <tbody>
    <tr>
      <td colwidth="180"><p>Design</p></td>
      <td colwidth="120"><p>Done</p></td>
    </tr>
  </tbody>
</table>
```

The table's style is `width` when every column has a stored width, and `min-width` otherwise. A column without a stored width writes `min-width` instead of `width` on its `<col>`.

The editor reads a cell's width from `colwidth`, such as `colwidth="180,120"`. In a table without merged cells, a cell without one takes the `width` attribute of the matching `<col>`, so HTML from other tools keeps its widths. The editor matches a cell to a `<col>` by the cell's place in its row, so a cell after a cell that spans columns, or below one that spans rows, takes the width of the wrong `<col>`. Give such cells a `colwidth`.

## The wrapper in saved HTML

With the default `View`, every table in the editor sits in a `<div class="tableWrapper">`. `getHTML()` has no wrapper by default, so a page that shows saved HTML gets tables without it. The Table option `renderWrapper` affects only `renderHTML` and `getHTML()`:

```ts
TableKit.configure({
  table: { renderWrapper: true },
})
```

With it, `getHTML()` returns each table inside `<div class="tableWrapper">`, and the same CSS works in the editor and on the page. Reading HTML ignores the wrapper. With `View: null`, the editor renders tables with `renderHTML` as well, so there `renderWrapper` also decides whether the editor has the wrapper.

## Repair a broken table

A table is broken when its rows cover different numbers of columns, or a merged cell spans past the end of the table. After each change to a table, such as typing in it, the editor repairs that table by adding the missing cells and shortening the spans.

Content you load with `setContent()` in a mounted editor is repaired right away, because loading it is a change. A table in the `content` you create the editor with stays as it is until the user changes it, and so does content you load into an editor that has never been mounted, such as a headless one. To repair it at once, call `fixTables()` right after you create the editor or load the content. It takes no arguments and returns `true`, also when nothing needed repair.

```ts
const editor = new Editor({
  extensions: [StarterKit, TableKit],
  content: html,
})

editor.commands.fixTables()
```

`html` stands for the HTML you load. The imports are the ones of the [complete example](../install.md#complete-example).

## Markdown

With the [Markdown](/editor/markdown) extension, tables are read from and written to GitHub Flavored Markdown tables. A Markdown table has a header row and plain cells, so writing a table changes some content, as this table shows:

| Editor table                                                | In Markdown                                                                                                                                        |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header cells                                                | Only a header row is kept. Header cells elsewhere, such as a header column, become ordinary cells. A table without a header row gets an empty one. |
| Alignment (`align`)                                         | Kept, taken from the first cell of the column that has one.                                                                                        |
| Cell with several paragraphs or line breaks                 | One line, with `<br>` between the lines. Reading restores the breaks in the browser. On a server without `DOMParser`, `<br>` stays text.           |
| Merged cell                                                 | One ordinary cell, so cells after it move to the left. Rows with fewer cells are padded with empty ones.                                           |
| Pipe character in a cell                                    | Written as `\|`.                                                                                                                                   |
| Several spaces in a row                                     | One space, also inside inline code. Spaces at the start and end of a cell are left out.                                                            |
| Formatting Markdown has no syntax for                       | Left out, such as a text color. The text stays.                                                                                                    |
| Column widths                                               | Left out.                                                                                                                                          |
| `verticalAlign`, `backgroundColor`, `colspan` and `rowspan` | Left out.                                                                                                                                          |

A Markdown table becomes a table with a header row of `tableHeader` cells.
