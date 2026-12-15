---
description: Let users drag column borders, give a table a width in percent, and make columns equal or as wide as their content.
---

# Table and column widths

Let users drag column borders, make a table as wide as the editor, or fit its columns to their content.

Drag a column border in this demo. The line under the table shows the stored width:

- Table and column widths: [Demo](https://embed.tiptap.dev/preview/Nodes/TableColumnWidths)

## Let users resize columns

To let the user drag the border between two columns, turn on `resizable`. The handle is visible only with CSS, such as the [starter stylesheet](../install.md#complete-example):

```ts
TableKit.configure({
  table: { resizable: true },
})
```

The new width is saved with the document, and a read-only editor shows it without the handles. To switch between the two, create the editor editable and then call `setEditable(false)`. An editor created with `editable: false` never gets the handles.

## Width in percent

A table with a width in percent grows and shrinks with the editor. To insert one, pass `width` to `insertTable()`. To change the table with the cursor, set its `relativeWidth` to a number, not to `'60%'`:

```ts
editor.chain().focus().insertTable({ rows: 3, cols: 3, width: 100 }).run()

editor.chain().focus().updateAttributes('table', { relativeWidth: 60 }).run()
```

For a table inside a cell, the percentage is of that cell. When the user drags the right edge of the table, the percentage changes.

To go back to a table in pixels, call `fitTableToContents()`, which works when the content fits the editor. Do not set `relativeWidth` to `null`, because the column widths of such a table are stored as shares, and as pixels they can be far too small.

## Fit and distribute columns

These commands change the table with the cursor, also when the user cannot drag columns. This demo tries them:

- Width commands: [Demo](https://embed.tiptap.dev/preview/Nodes/TableWidthCommands)

| Command                 | The table                                                                 | The columns                                                         |
| ----------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `fitTableToContainer()` | Gets a width of 100 percent                                               | Keep their proportions. One without a stored width gets the average |
| `distributeColumns()`   | Keeps its width                                                           | Get the same width                                                  |
| `fitTableToContents()`  | Is as wide as its columns, or 100 percent when they do not fit the editor | Are as wide as their content. At 100 percent, long text wraps       |

In a table where only some columns have been dragged, `distributeColumns()` can make the table narrower. Call `fitTableToContainer()` before it.

`fitTableToContents()` measures the table in the browser, so it returns `false` on a server. It runs once, so the columns do not follow when the user types more.

## Wide tables

A table whose columns have stored widths can be wider than the editor, for example on a phone. With the starter or the [complete stylesheet](../guides/style.md#complete-stylesheet), it then scrolls sideways. A new table has no stored widths, so its columns get narrower instead. To make it scroll too, give them a [minimum width](#minimum-widths).

## Minimum widths

The user can drag a column down to `cellMinWidth`. To give the columns of a new table more room than that, set `defaultCellMinWidth`:

```ts
TableKit.configure({
  table: { resizable: true, defaultCellMinWidth: 120 },
})
```

A new table with ten columns is then at least 1200 pixels wide. A table with a width in percent ignores the option.

## Options

Pass these to `TableKit.configure()` under `table`:

| Option                | Type             | Default | Description                                                                      |
| --------------------- | ---------------- | ------- | -------------------------------------------------------------------------------- |
| `resizable`           | `boolean`        | `false` | Lets the user drag column borders                                                |
| `cellMinWidth`        | `number`         | `25`    | The smallest width in pixels the user can drag a column to                       |
| `defaultCellMinWidth` | `number \| null` | `null`  | The minimum width of a column without a stored width. `null` uses `cellMinWidth` |
| `lastColumnResizable` | `boolean`        | `true`  | Lets the user drag the right border of the last column                           |
| `handleWidth`         | `number`         | `5`     | How close to the border the pointer has to be, in pixels. Rows use it too        |
