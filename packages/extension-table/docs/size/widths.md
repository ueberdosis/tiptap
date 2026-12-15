---
description: Let users drag column borders to set column widths, and see how the table width follows from them.
---

# Table and column widths

A table is as wide as its columns. You can let the user drag column borders, and the document stores the width each column gets.

This demo shows columns with stored widths and lets you drag column borders:

- Table and column widths: [Demo](https://embed.tiptap.dev/preview/Nodes/TableColumnWidths)

## Let users resize columns

Set the Table option `resizable` to `true` and the user can drag the right border of a column:

```ts
TableKit.configure({
  table: { resizable: true },
})
```

[Install tables](../install.md#complete-example) has the complete editor. While the pointer is near a border, the editor draws a resize handle there, a `<div class="column-resize-handle">`, and gives the editor element the class `resize-cursor`. Both need CSS, which [Style tables](../guides/style.md) has. A read-only editor shows the stored widths and cannot be resized.

The right edge of the table can be dragged too, which changes the width of the last column, unless you set `lastColumnResizable` to `false`.

No column goes below `cellMinWidth` while the user drags. At the end of a drag, the editor stores the new width in the cells of that column, and the other columns keep what they had. [HTML and Markdown](../guides/html-and-markdown.md) shows how the widths are stored in the document and in HTML.

## How wide a column is

A column gets a stored width when the user drags its border. Until then it has none:

| Column                 | Width                                                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| With a stored width    | That width, but never less than `cellMinWidth`                                                                                       |
| Without a stored width | At least `cellMinWidth`. The browser decides the rest, so with the starter stylesheet these columns share the space the others leave |

When every column has a stored width, the editor sets the table's width to their sum, even though the starter stylesheet sets `width: 100%` on tables. A stored width below `cellMinWidth`, for example from imported HTML, still counts with its stored value in that sum, while its column is drawn at `cellMinWidth`. With stored widths of 10px and 100px and a `cellMinWidth` of 25px, the table's `style` says `width: 110px`, but its columns are 25px and 100px wide, so the browser draws the table at least 125px wide. When the minimums add up to more than the editor, the table overflows.

## Options

Pass these under `table` in `TableKit.configure()`, or to `Table.configure()`.

| Option                | Type      | Default | Description                                                 |
| --------------------- | --------- | ------- | ----------------------------------------------------------- |
| `resizable`           | `boolean` | `false` | Lets the user drag column borders.                          |
| `lastColumnResizable` | `boolean` | `true`  | Lets the user drag the right edge of the table.             |
| `cellMinWidth`        | `number`  | `25`    | The smallest width in pixels the user can drag a column to. |
| `handleWidth`         | `number`  | `5`     | How close to a border in pixels the pointer has to be.      |
