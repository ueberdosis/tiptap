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

In a table without a width in percent, a column without a stored width writes `min-width` instead of `width` on its `<col>`. The table then has `min-width` in its style too, instead of `width`.

The editor reads a cell's width from the first of these it finds:

1. The `colwidth` attribute of the cell, such as `colwidth="180,120"` for a cell across two columns.
2. The `width` attribute of the `<col>` of each column the cell covers, such as `<col width="180">`. So HTML from other tools keeps its widths, also in tables with merged cells.

The `style` of a `<col>` is for the browser only, and the editor does not read it.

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

A row with a height has its rule in `data-tt-height-rule` and the height in its inline style:

```html
<tr data-tt-height-rule="atLeast" style="height: 60px; --tt-table-row-exact-height: none;"></tr>
<tr data-tt-height-rule="exact" style="height: 40px; --tt-table-row-exact-height: 40px;"></tr>
<tr data-tt-height-rule="auto" style="height: auto; --tt-table-row-exact-height: none;"></tr>
```

`--tt-table-row-exact-height` holds the height of an exact row, which [cell clipping](../size/clipped-content.md) reads. For the other rules it is `none`, so the row is never cut off.

A row without a height is a plain `<tr>`. With `clipToRowHeight` on, it is `<tr style="--tt-table-row-exact-height: initial;">`, so a table nested in an exact row is not cut off to the outer row. An [exact height from your stylesheet](./advanced-styles.md#give-rows-a-height-in-a-stylesheet) still applies to it.

### Heights the editor reads

| In the HTML                                                             | The row gets                                                                                                   |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `data-tt-height-rule` with a height, or `auto` without one              | That rule                                                                                                      |
| `mso-height-rule: exactly` and a height in the style, as Word writes it | An exact height                                                                                                |
| A height without a rule                                                 | `atLeast`, as CSS treats the height of a `<tr>`, so HTML from other tools keeps its heights as minimum heights |
| A height in pixels, points, inches, centimeters or millimeters          | The height in pixels                                                                                           |
| A height in another unit, such as `2em`                                 | `null`                                                                                                         |

A table pasted as a new block keeps its row heights. A table pasted into an existing table loses them, because the editor fills the existing cells with the pasted content. Rows it adds to fit the paste get no height either.

### Copy exact rows to Word

Word pastes a row as an exact row only when the row has `mso-height-rule: exactly`. Turn on the `wordClipboard` option of the table row to write it on each exact row of the HTML the editor copies. `getHTML()` does not have it:

```ts
TableKit.configure({
  tableRow: { wordClipboard: true },
})
```

The option sets the editor's `clipboardSerializer`, the function that turns copied content into HTML. ProseMirror, the library Tiptap is built on, uses only the first one it finds, also when the user copies a paragraph. So the option conflicts with a `clipboardSerializer` of your own:

| Your `clipboardSerializer` is in    | What happens                             |
| ----------------------------------- | ---------------------------------------- |
| `editorProps`                       | Yours runs, and the Word rule is off     |
| An extension with a higher priority | Yours runs, and the Word rule is off     |
| An extension with a lower priority  | Yours is not used while the option is on |

## The wrapper in saved HTML

With the default `View`, every table in the editor sits in a `<div class="tableWrapper">`. `getHTML()` has no wrapper by default, so a page that shows saved HTML gets tables without it. The Table option `renderWrapper` affects only `renderHTML` and `getHTML()`:

```ts
TableKit.configure({
  table: { renderWrapper: true },
})
```

With it, `getHTML()` returns each table inside `<div class="tableWrapper">`, and the CSS for the wrapper works in the editor and on the page. Reading HTML ignores the wrapper.

The rules for the outer borders of a table need other selectors on the page. [Borders in HTML](../cells/borders.md#borders-in-html) has them.

With `View: null`, the editor renders tables with `renderHTML` as well, so there `renderWrapper` also decides whether the editor has the wrapper.

## Repair a broken table

A table is broken when its rows cover different numbers of columns, or a merged cell spans past the end of the table. After each change to a table, such as typing in it, the editor repairs that table by adding the missing cells and shortening the spans.

When the editor repairs content you load depends on how you load it:

| You load the content                                          | The editor repairs it              |
| ------------------------------------------------------------- | ---------------------------------- |
| With `setContent()` in a mounted editor                       | Right away, because it is a change |
| As the `content` you create the editor with                   | When the user changes that table   |
| Into an editor that was never mounted, such as a headless one | Not on its own                     |

In the last two cases, call `fixTables()` right after you create the editor or load the content to repair it at once:

```ts
const editor = new Editor({
  extensions: [StarterKit, TableKit],
  content: html,
})

editor.commands.fixTables()
```

`html` stands for the HTML you load. The imports are the ones of the [complete example](../install.md#complete-example). `fixTables()` takes no arguments and returns `true`, also when nothing needed repair.

## Markdown

With the [Markdown](/editor/markdown) extension, tables are read from and written to GitHub Flavored Markdown tables. A Markdown table has a header row and plain cells, so writing a table changes some content, as this table shows:

| Editor table                                                                      | In Markdown                                                                                                                              |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Header cells                                                                      | Kept as a whole [header row](#header-cells-in-markdown) when the first row has one. Header cells in other rows become ordinary cells.    |
| Alignment (`align`)                                                               | Kept, taken from the first cell of the column that has one.                                                                              |
| Cell with several paragraphs or line breaks                                       | One line, with `<br>` between the lines. Reading restores the breaks in the browser. On a server without `DOMParser`, `<br>` stays text. |
| Merged cell                                                                       | One ordinary cell, so cells after it move to the left. Rows with fewer cells are padded with empty ones.                                 |
| Pipe character in a cell                                                          | Written as `\|`.                                                                                                                         |
| Several spaces in a row                                                           | One space, also inside inline code. Spaces at the start and end of a cell are left out.                                                  |
| Formatting Markdown has no syntax for                                             | Left out, such as a text color. The text stays.                                                                                          |
| Row heights, column widths and the width of the table in percent                  | Left out.                                                                                                                                |
| `verticalAlign`, `backgroundColor`, `padding`, `borders`, `colspan` and `rowspan` | Left out.                                                                                                                                |

### Header cells in Markdown

A Markdown table always has a header row, so what it holds depends on the first row of the editor table:

| The first row has                                   | The Markdown header row                                                     |
| --------------------------------------------------- | --------------------------------------------------------------------------- |
| At least one header cell, also from a header column | The whole first row                                                         |
| No header cell                                      | An empty row added above the table, and the first row stays an ordinary row |

When the editor reads a Markdown table, its header row becomes a row of `tableHeader` cells.
