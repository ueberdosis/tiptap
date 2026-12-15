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

[Install tables](../install.md#complete-example) has the complete editor. While the pointer is near a border, the editor draws a resize handle there, a `<div class="column-resize-handle">`, and gives the editor element the class `resize-cursor`. Both need CSS, which [Style tables](../guides/style.md) has. A read-only editor shows the stored widths and cannot be resized.

The right edge of the table can be dragged too, which changes the width of the last column, unless you set `lastColumnResizable` to `false`.

No column goes below `cellMinWidth` while the user drags. At the end of a drag, the editor stores the new width in the cells of that column, and the other columns keep what they had. A table with a width in percent [resizes differently](#resize-columns-of-a-table-with-a-width-in-percent). [HTML and Markdown](../guides/html-and-markdown.md) shows how the widths are stored in the document and in HTML.

## How wide a column is

A column gets a stored width when the user drags its border, or from a [width command](#fit-the-widths-with-a-command). Until then it has none. In a table without a width in percent, that gives these widths:

| Column                 | Width                                                                                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| With a stored width    | That width, but never less than `cellMinWidth`                                                                                                                                                                           |
| Without a stored width | At least `defaultCellMinWidth`, which is `cellMinWidth` unless you set it. The browser decides the rest, so with the [starter stylesheet](../install.md#complete-example) these columns share the space the others leave |

When every column has a stored width, the editor sets the table's width to their sum, even though the starter stylesheet sets `width: 100%` on tables. A stored width below `cellMinWidth`, for example from imported HTML, still counts with its stored value in that sum, while its column is drawn at `cellMinWidth`. With stored widths of 10px and 100px and a `cellMinWidth` of 25px, the table's `style` says `width: 110px`, but its columns are 25px and 100px wide, so the browser draws the table at least 125px wide. When the minimums add up to more than the editor, the table overflows.

Set `defaultCellMinWidth` to give the columns of a new table more room than the smallest width the user can drag them to:

```ts
TableKit.configure({
  table: { resizable: true, cellMinWidth: 40, defaultCellMinWidth: 120 },
})
```

A new table with ten columns is then at least 1200 pixels wide, and the user can still make each column as narrow as 40 pixels.

## Give a table a width in percent

A table with a width in percent follows the width of its container, so it grows and shrinks with the editor. The container is the element around the table: the editor's content area, or the cell a nested table is in.

Pass `width` when you insert the table. This one takes up the full width:

```ts
editor.chain().focus().insertTable({ rows: 3, cols: 3, width: 100 }).run()
```

`editor` is the editor of the [complete example](../install.md#complete-example). The table stores the number in its `relativeWidth` attribute, so you can also change it later, while the cursor is in the table:

```ts
editor.chain().focus().updateAttributes('table', { relativeWidth: 60 }).run()
```

The value is a number above 0. The editor does not check it, so `0` or the string `'60%'` is stored but has no effect. A value above 100 makes the table wider than its container.

In such a table, the stored column widths are proportions, not pixels. Columns stored as 180 and 120 add up to 300, so they take up 60% and 40% of the table. A column without a stored width, such as one the user just added, gets the average of the others. When no column has a stored width, all are equally wide. If you write your own CSS, set `table-layout: fixed` on the table, as the starter stylesheet does. Without it, the browser changes the proportions to suit the content.

The table never gets narrower than its number of columns times `cellMinWidth`, so in a very narrow container it overflows. `defaultCellMinWidth` has no effect on it.

### Resize columns of a table with a width in percent

With `resizable` on, what a drag changes depends on the border:

| The user drags               | What changes                                                                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| A border between two columns | Width moves from one of the two columns to the other. The table keeps its width                                               |
| The right edge of the table  | The last column and the percentage of the table, up to the edge of the container. `lastColumnResizable: false` turns this off |

### Go back to a table as wide as its columns

Call `fitTableToContents()`. It measures the columns, stores their widths in pixels and removes the percentage. When the content does not fit into the container, the table gets 100% instead.

Do not set `relativeWidth` to `null` for this. The stored proportions would then count as pixels, and they can be as small as 1, so the columns could shrink to `cellMinWidth`.

## Fit the widths with a command

These commands change the table with the cursor, for example from a toolbar button. They also work with `resizable` off:

| Command                 | The table                                                                                            | The columns                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `distributeColumns()`   | Keeps its width                                                                                      | Are equally wide                            |
| `fitTableToContainer()` | Gets a width of 100%                                                                                 | Keep their proportions                      |
| `fitTableToContents()`  | Is as wide as its columns, or 100% when they do not fit next to each other without wrapping the text | Are as wide as their content, where it fits |

Try the three buttons in this demo, which starts with a table at 80%, and resize the window to see which tables follow it:

- Width commands: [Demo](https://embed.tiptap.dev/preview/Nodes/TableWidthCommands)

```ts
editor.chain().focus().distributeColumns().run()
```

`distributeColumns()` does nothing in a table where no column has a stored width. Call `fitTableToContainer()` there, which also makes the columns equal.

`fitTableToContents()` runs once and does not keep the table fitted while the user types. It measures the table in the browser, so it needs an editor that is mounted and visible. Each column gets at least `cellMinWidth`. When the content is too wide for one line per cell, the table gets 100% and the text wraps. A word too long even for that overflows its cell.

## Options

Pass these under `table` in `TableKit.configure()`, or to `Table.configure()`.

| Option                | Type             | Default | Description                                                                                  |
| --------------------- | ---------------- | ------- | -------------------------------------------------------------------------------------------- |
| `resizable`           | `boolean`        | `false` | Lets the user drag column borders.                                                           |
| `lastColumnResizable` | `boolean`        | `true`  | Lets the user drag the right edge of the table.                                              |
| `cellMinWidth`        | `number`         | `25`    | The smallest width in pixels the user can drag a column to.                                  |
| `defaultCellMinWidth` | `number \| null` | `null`  | The smallest width in pixels of a column without a stored width. `null` uses `cellMinWidth`. |
| `handleWidth`         | `number`         | `5`     | How close to a border in pixels the pointer has to be.                                       |

## Commands

Each command acts on the table with the cursor and returns `false` outside a table.

### distributeColumns()

Makes all columns of the table equally wide and keeps the width of the table. Takes no arguments. Also returns `false` when no column has a stored width, and when the columns are equal already. See [Fit the widths with a command](#fit-the-widths-with-a-command).

A column without a stored width counts with `defaultCellMinWidth`, or with the average of the others in a table with a width in percent. Widths are stored as whole numbers, so a table in pixels can end up a few pixels wider or narrower.

### fitTableToContainer()

Sets the width of the table to 100% of its container. Takes no arguments. Also returns `false` when the table is at 100% already and every column has a stored width.

```ts
editor.chain().focus().fitTableToContainer().run()
```

### fitTableToContents()

Makes each column as wide as its content. Takes no arguments. Also returns `false` when the table has no measurable width, for example because the editor is hidden. Otherwise it returns `true`, even when the widths stay the same, and so does `can().fitTableToContents()`.

```ts
editor.chain().focus().fitTableToContents().run()
```

> [!WARNING]
> **Editors that are not mounted**
>
> `fitTableToContents()` and `can().fitTableToContents()` throw an error while the cursor is in a table and the editor is not mounted, such as on a server.

CSS that depends on a cell's place, such as `td:nth-child(2)`, does not count in the measurement. An `<iframe>` or `<video>` in a cell loads again when the command runs.

If you build an extension that draws one table as several `<table>` elements, such as one per page, [replace the measurement](../api-reference/table.md#storage) with your own.
