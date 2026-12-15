---
description: See how a table is stored in JSON, HTML and Markdown, and what each format keeps.
---

# Tables in HTML and Markdown

A table is stored in `getJSON()` and `getHTML()` with its column widths and row heights as attributes, and Markdown keeps the text with the inline formatting Markdown can express, the header row and the alignment.

## What getJSON() stores

The width of a column is stored on its cells in `colwidth`, an array of pixel widths with one entry for each column the cell spans. This cell is 180 pixels wide:

```json
{
  "type": "tableCell",
  "attrs": {
    "colspan": 1,
    "rowspan": 1,
    "colwidth": [180],
    "align": null,
    "backgroundColor": null,
    "verticalAlign": null,
    "padding": null,
    "borders": null
  },
  "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Design" }] }]
}
```

The height of a row is stored on the row, and a width in percent on the table:

| Attribute       | Node  | Value                                                          |
| --------------- | ----- | -------------------------------------------------------------- |
| `colwidth`      | cell  | `[180]`, `[180, 120]` for a cell across two columns, or `null` |
| `rowHeight`     | row   | `{ rule: 'exact', value: 40 }` or `null`                       |
| `relativeWidth` | table | `60` for a table at 60% of its container, or `null`            |

In a table with a `relativeWidth`, the numbers in `colwidth` are proportions, not pixels.

[Table and column widths](../size/widths.md) and [Heights](../size/heights.md) explain how each value changes the table.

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

In a table without a width in percent, the table's style is `width` when every column has a stored width, and `min-width` otherwise. A column without a stored width writes `min-width` instead of `width` on its `<col>`.

The editor reads a cell's width from `colwidth`, such as `colwidth="180,120"`. A cell without one takes the `width` attribute of the `<col>` of each column it covers, such as `<col width="180">`, so HTML from other tools keeps its widths, also in tables with merged cells. The `style` of a `<col>` is for the browser only, and the editor does not read it.

### Tables with a width in percent

A table with a [width in percent](../size/widths.md#give-a-table-a-width-in-percent) has it in its style, and each `<col>` has its part of the table in percent:

```html
<table style="width: 60%; min-width: 50px;">
  <colgroup>
    <col style="width: 60%;" />
    <col style="width: 40%;" />
  </colgroup>
  <tbody>
    <tr>
      <td colwidth="180"><p>Design</p></td>
      <td colwidth="120"><p>Done</p></td>
    </tr>
  </tbody>
</table>
```

The `min-width` is the number of columns times `cellMinWidth`. It keeps the columns readable in a narrow container.

The editor reads the percentage from `style="width: 60%"` or `width="60%"` on the `<table>`, so a table pasted from another app keeps it. When the `<table>` has both, the style counts. A width in another unit, such as `500px`, is not read, because a table without a percentage is as wide as its columns.

## Heights in HTML

A row with a height has its rule in `data-tt-height-rule` and the height in its inline style. The style also sets `--tt-table-row-exact-height`, which holds the height of an exact row and which [cell clipping](../size/clipped-content.md) reads. For the other rules it is `none`, so the row is never cut off:

```html
<tr data-tt-height-rule="atLeast" style="height: 60px; --tt-table-row-exact-height: none;"></tr>
<tr data-tt-height-rule="exact" style="height: 40px; --tt-table-row-exact-height: 40px;"></tr>
<tr data-tt-height-rule="auto" style="height: auto; --tt-table-row-exact-height: none;"></tr>
```

A row without a height is a plain `<tr>`. With `clipToRowHeight` on, it is `<tr style="--tt-table-row-exact-height: initial;">`, so a table nested in an exact row is not cut off to the outer row. A [table style's exact height](./style.md#give-rows-a-height-in-a-stylesheet) still applies to it.

The editor reads the rule from `data-tt-height-rule`, or from `mso-height-rule: exactly` in the row's style, which is how Word writes an exact row. A height without a rule is `atLeast`, which is how CSS treats the height of a `<tr>`, so HTML from other tools keeps its heights as minimum heights.

The editor reads pixels, points, inches, centimeters and millimeters, and stores the height in pixels. A height in another unit, such as `2em`, gives the row `null`.

A table pasted as a new block keeps its row heights. A table pasted into an existing table loses them. The editor fills the existing cells with the pasted content and leaves out the pasted rows' heights, also for rows it adds to fit the paste.

Word pastes a row from the clipboard as an exact row only when the row has `mso-height-rule: exactly`. Turn on the `wordClipboard` option of the table row to write it on each exact row of the HTML the editor copies. `getHTML()` does not have it.

```ts
TableKit.configure({
  tableRow: { wordClipboard: true },
})
```

The option sets the editor's `clipboardSerializer`, and ProseMirror uses only the first one it finds, also when the user copies a paragraph. A `clipboardSerializer` in `editorProps` or in an Extension with a higher priority turns the Word rule off. One in an Extension with a lower priority is not used while the option is on.

## The wrapper in saved HTML

With the default `View`, every table in the editor sits in a `<div class="tableWrapper">`. `getHTML()` has no wrapper by default, so a page that shows saved HTML gets tables without it. The Table option `renderWrapper` affects only `renderHTML` and `getHTML()`:

```ts
TableKit.configure({
  table: { renderWrapper: true },
})
```

With it, `getHTML()` returns each table inside `<div class="tableWrapper">`, and the CSS for the wrapper works in the editor and on the page. The rules for the outer borders of a table need other selectors on the page. [Borders in HTML](../cells/borders.md#borders-in-html) has them. Reading HTML ignores the wrapper. With `View: null`, the editor renders tables with `renderHTML` as well, so there `renderWrapper` also decides whether the editor has the wrapper.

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

| Editor table                                                                      | In Markdown                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header cells                                                                      | When the first row has at least one header cell, the whole first row becomes the Markdown header row. A header column has a header cell in the first row too, so its first row becomes the header row as well. Header cells in other rows become ordinary cells. A table whose first row has no header cell gets an empty header row. |
| Alignment (`align`)                                                               | Kept, taken from the first cell of the column that has one.                                                                                                                                                                                                                                                                           |
| Cell with several paragraphs or line breaks                                       | One line, with `<br>` between the lines. Reading restores the breaks in the browser. On a server without `DOMParser`, `<br>` stays text.                                                                                                                                                                                              |
| Merged cell                                                                       | One ordinary cell, so cells after it move to the left. Rows with fewer cells are padded with empty ones.                                                                                                                                                                                                                              |
| Pipe character in a cell                                                          | Written as `\|`.                                                                                                                                                                                                                                                                                                                      |
| Several spaces in a row                                                           | One space, also inside inline code. Spaces at the start and end of a cell are left out.                                                                                                                                                                                                                                               |
| Formatting Markdown has no syntax for                                             | Left out, such as a text color. The text stays.                                                                                                                                                                                                                                                                                       |
| Row heights, column widths and the width of the table in percent                  | Left out.                                                                                                                                                                                                                                                                                                                             |
| `verticalAlign`, `backgroundColor`, `padding`, `borders`, `colspan` and `rowspan` | Left out.                                                                                                                                                                                                                                                                                                                             |

A Markdown table becomes a table with a header row of `tableHeader` cells.
