---
description: Let users drag column borders, give a table a width in percent, and make columns equal or as wide as their content.
---

# Table and column widths

A table is as wide as its columns, or as wide as a percentage of the editor that you set. You can let the user drag column borders, and commands make the columns equal or fit the table to the editor or to its content.

This demo shows columns with stored widths and lets you drag column borders:

- Table and column widths: [Demo](https://embed.tiptap.dev/preview/Nodes/TableColumnWidths)

## Let users resize columns

Set the Table option `resizable` to `true` and the user can drag the right border of a column:

```ts
TableKit.configure({
  table: { resizable: true },
})
```

[Install tables](../install.md#complete-example) has the complete editor with the CSS for the resize handle. At the end of a drag, the document stores the new width of that column, and the other columns keep theirs. The user can also drag the right edge of the table, which changes the last column, unless you set `lastColumnResizable` to `false`.

A read-only editor shows the stored widths and cannot be resized. [Tables in JSON, HTML and Markdown](../guides/html-and-markdown.md) shows how to save a table.

## Give a table a width in percent

A table with a width in percent follows its container, so it grows and shrinks with the editor. The container is the editor's content area, or the cell a nested table is in. Pass `width` when you insert the table:

```ts
editor.chain().focus().insertTable({ rows: 3, cols: 3, width: 100 }).run()
```

`editor` is the editor of the complete example. To change the width later, set the table's `relativeWidth` attribute while the cursor is in the table:

```ts
editor.chain().focus().updateAttributes('table', { relativeWidth: 60 }).run()
```

The value is a number above 0. The editor does not check it, so `0` or the string `'60%'` is stored but has no effect. Above 100, the table is wider than its container.

In a table with a width in percent, the stored column widths are proportions, not pixels. Columns stored as 180 and 120 take up 60% and 40% of the table. If you write your own CSS, set `table-layout: fixed` on the table as the starter stylesheet does, or the browser changes the proportions to suit the content.

### Resize columns of a table with a width in percent

With `resizable` on, what a drag changes depends on the border:

| The user drags               | What changes                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------- |
| A border between two columns | Width moves from one of the two columns to the other. The table keeps its width  |
| The right edge of the table  | The last column and the percentage of the table, up to the edge of the container |

### Go back to a table as wide as its columns

Call `fitTableToContents()`, which stores the column widths in pixels and removes the percentage. When the content is wider than the container, the table gets 100% instead.

Do not set `relativeWidth` to `null` for this. The proportions would then count as pixels, and they can be as small as 1, so the columns could shrink to `cellMinWidth`.

## Fit the widths with a command

These commands change the table with the cursor, for example from a toolbar button. They also work with `resizable` off:

| Command                 | The table                                                                 | The columns                                                       |
| ----------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `distributeColumns()`   | Keeps its width                                                           | Are equally wide                                                  |
| `fitTableToContainer()` | Gets a width of 100%                                                      | Keep their proportions                                            |
| `fitTableToContents()`  | Is as wide as its columns, or 100% when they are wider than the container | Are as wide as their content, or share the 100% and wrap the text |

```ts
editor.chain().focus().fitTableToContainer().run()
```

Try the three buttons in this demo, which starts with a table at 80%, and resize the window to see which tables follow it:

- Width commands: [Demo](https://embed.tiptap.dev/preview/Nodes/TableWidthCommands)

## How wide a column is

A column gets a stored width when the user drags its border, or from a width command. Until then it has none:

| Column                 | In a table without a percentage                                                                                                               | In a table with a width in percent                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| With a stored width    | That width, but at least `cellMinWidth`                                                                                                       | Its proportion of the table                                        |
| Without a stored width | At least `defaultCellMinWidth`. With the [starter stylesheet](../install.md#complete-example), these columns share the space the others leave | The average of the others, or all equal when no column has a width |

When every column has a stored width, the table is as wide as their sum, also when your CSS sets `width: 100%`. Widths below `cellMinWidth`, for example from imported HTML, count in that sum with their stored value. With columns of 10px and 100px, the table's `style` says `width: 110px`, but the browser draws it at least 125px wide, because the first column gets the 25px of `cellMinWidth`.

When the smallest widths add up to more than the editor, the table overflows. A table with a width in percent needs at least `cellMinWidth` for each column.

## Options

Pass these under `table` in `TableKit.configure()`, or to `Table.configure()`.

| Option                | Type             | Default | Description                                                                                  |
| --------------------- | ---------------- | ------- | -------------------------------------------------------------------------------------------- |
| `resizable`           | `boolean`        | `false` | Lets the user drag column borders.                                                           |
| `lastColumnResizable` | `boolean`        | `true`  | Lets the user drag the right edge of the table.                                              |
| `cellMinWidth`        | `number`         | `25`    | The smallest width in pixels the user can drag a column to.                                  |
| `defaultCellMinWidth` | `number \| null` | `null`  | The smallest width in pixels of a column without a stored width. `null` uses `cellMinWidth`. |
| `handleWidth`         | `number`         | `5`     | How close to a border in pixels the pointer has to be.                                       |

Set `defaultCellMinWidth` above `cellMinWidth` to give new tables more room. With `120`, a new table with ten columns is at least 1200 pixels wide, and the user can still drag each column down to `cellMinWidth`. It has no effect on a table with a width in percent.

## Commands

Each command takes no arguments, acts on the table with the cursor and returns `false` outside a table.

### distributeColumns()

Makes all columns equally wide and keeps the width of the table. Also returns `false` when the columns are equal already, and when no column has a stored width. Call `fitTableToContainer()` there, which makes them equal too.

A column without a stored width counts as `defaultCellMinWidth`, or as the average of the others in a table with a width in percent. Widths are stored as whole numbers, so a table in pixels can end up a few pixels wider or narrower.

### fitTableToContainer()

Sets the width of the table to 100% of its container. Also returns `false` when the table is at 100% already and every column has a stored width.

### fitTableToContents()

Makes each column as wide as its content, and at least `cellMinWidth`. Also returns `false` when the editor is not mounted, such as on a server, or is hidden, because it measures the table in the browser. Otherwise it returns `true`, even when the widths stay the same, and so does `can().fitTableToContents()`.

- The command runs once, so the table does not follow when the user types more.
- When the content does not fit on one line per cell, the table gets 100%. A word too long even for that overflows its cell.
- CSS that depends on a cell's place, such as `td:nth-child(2)`, does not count in the measurement.
- An `<iframe>` or `<video>` in a cell loads again when the command runs.

If your extension draws one table as several `<table>` elements, such as one per page, [replace the measurement](../api-reference/table.md#storage) with your own.
