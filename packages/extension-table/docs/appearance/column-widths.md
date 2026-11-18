# Column widths

With resizing turned on, the user drags the border between two columns to change the width of a column. The document stores the width in pixels, so the column keeps it when the document is saved and opened again.

Drag the border between two columns. The line under the editor shows the stored width of the cell the cursor is in.

- Column widths: [Demo](https://embed.tiptap.dev/preview/Nodes/TableColumnWidths)

## Let users resize columns

To let the user resize columns, set the Table option `resizable` to `true`. With [TableKit](../api-reference/table-kit.md), pass it under `table`:

```ts
TableKit.configure({
  table: { resizable: true },
})
```

The user then drags the right border of a column. While the pointer is near a border, the editor draws a resize handle there and gives the editor element the class `resize-cursor`. Both need CSS, which [Style tables](./style.md#resize-handles) has.

Resizing works only while the editor is editable. A read-only editor shows the stored widths, but the user cannot change them.

The border at the right edge of the table can be dragged too, which changes the width of the last column. To keep the last column from being resized, set `lastColumnResizable` to `false`.

## How wide a column is

A column is as wide as the width stored in its cells, once the user has resized it. A column without a stored width is at least `cellMinWidth` wide, 25 pixels by default.

The table sets its own width as an inline style, from its columns:

- **Every column has a stored width.** The table gets `width` with the sum of the widths. An inline style wins over your CSS, so the table has exactly that width even when your stylesheet says `width: 100%`.
- **At least one column has none.** The table gets `min-width` with the sum of the stored widths and `cellMinWidth` for each column without one. With `width: 100%` in your CSS, the table fills the editor, and the columns without a stored width share the space the others leave.

`cellMinWidth` is also the smallest width the user can drag a column to, and a stored width below it shows at `cellMinWidth`:

```ts
TableKit.configure({
  table: { resizable: true, cellMinWidth: 80 },
})
```

## How widths are stored

The width of a column is stored on its cells, in the `colwidth` attribute: an array of pixel widths, one for each column the cell spans. A cell in one column has one entry, such as `[180]`, and a [merged cell](../structure/select-and-merge-cells.md) across two columns has two, such as `[180, 120]`. A cell without a stored width has `colwidth: null`.

When the user resizes a column, the editor writes the new width into the `colwidth` of every cell in that column. The other columns keep what they had, so after the first resize of a new table, only that column has a stored width.

This cell is 180 pixels wide in the JSON of `getJSON()`:

```json
{
  "type": "tableCell",
  "attrs": { "colspan": 1, "rowspan": 1, "colwidth": [180], "align": null },
  "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Design" }] }]
}
```

To give a table column widths from your code, write `colwidth` into the cells of the content you load, as in this JSON, or as `colwidth="180"` in HTML. Every cell of a column needs the same width.

## Widths in HTML

In the HTML of `getHTML()`, a cell with a stored width has a `colwidth` attribute, and the table has a `<colgroup>` with one `<col>` per column. The table's own style holds its width as described in [How wide a column is](#how-wide-a-column-is):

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

When the editor reads HTML, a cell takes its width from its `colwidth` attribute, such as `colwidth="180,120"` for a cell across two columns. A cell without one takes the `width` of the matching `<col>` in the table's `<colgroup>`, so HTML from other tools keeps its column widths too.

## Options

These options of the Table node control resizing. Pass them under `table` in `TableKit.configure()`.

| Option                | Type      | Default | Description                                                                                      |
| --------------------- | --------- | ------- | ------------------------------------------------------------------------------------------------ |
| `resizable`           | `boolean` | `false` | Lets the user drag column borders to resize columns                                              |
| `cellMinWidth`        | `number`  | `25`    | The smallest width of a column in pixels, while resizing and for a column without a stored width |
| `handleWidth`         | `number`  | `5`     | How close to a border, in pixels, the pointer has to be to start a resize                        |
| `lastColumnResizable` | `boolean` | `true`  | Whether the right border of the last column can be dragged                                       |
