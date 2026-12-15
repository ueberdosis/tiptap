---
description: Give a row a minimum or an exact height in pixels, and let users drag it with row resizing.
---

# Heights

A row is as tall as its content until you give it a height. The height is at least a number of pixels or exactly that many, and the user can drag it with row resizing on.

This demo sets the height of rows and lets you drag it:

- Heights: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowHeights)

## Set the height of a row

Set the row's `rowHeight` attribute with `updateAttributes()`. This makes the row with the cursor at least 60 pixels tall:

```ts
editor
  .chain()
  .focus()
  .updateAttributes('tableRow', { rowHeight: { rule: 'atLeast', value: 60 } })
  .run()
```

`editor` is the editor of the [complete example](../install.md#complete-example). The attribute comes with TableKit, so there is nothing to turn on. It takes one of these values:

| Value                            | The row                                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{ rule: 'atLeast', value: 60 }` | Is at least 60 pixels tall, and taller when its content needs more                                                                                |
| `{ rule: 'exact', value: 40 }`   | Is 40 pixels tall. With [`clipToRowHeight`](./clipped-content.md), content that does not fit is cut off. Without it, the row grows like `atLeast` |
| `{ rule: 'auto' }`               | Is as tall as its content, even when your stylesheet gives rows a height                                                                          |
| `null`                           | Stores no height. This is the default                                                                                                             |

The editor does not check the value, so a height such as `{ rule: 'exact' }` without a `value` is stored but has no effect. Heights render rounded to hundredths of a pixel, as HTML is read, so a height below `0.005` has no effect either.

With cells selected in several rows, the command sets each of those rows. `null` removes the height, and `editor.getAttributes('tableRow').rowHeight` reads the height of the row with the cursor. A row you add with `addRowAfter()` or Tab starts without a height.

[Tables in JSON, HTML and Markdown](../guides/html-and-markdown.md) shows how to save a table. A table pasted into an existing table loses its row heights, and so do the rows the paste adds. `@tiptap/extension-table` exports the TypeScript type `RowHeight`.

## Let users resize rows

Set the Table option `rowResizable` to `true`, and the user can drag the bottom edge of a row:

```ts
TableKit.configure({
  table: { rowResizable: true },
})
```

The handle and the cursor need the CSS of [Style tables](../guides/style.md). What a drag stores follows Word:

| The user                             | The row gets                                                                                                                                                                                                                 |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Drags a row with an exact height     | The new height, still exact                                                                                                                                                                                                  |
| Drags any other row                  | `atLeast` the new height, in whole pixels, at least 10                                                                                                                                                                       |
| Drags a row smaller than its content | `atLeast` the new height, so it stays as tall as its content. An exact row stays exact and is cut off. With [dragging below the content](./clipped-content.md#let-users-drag-a-row-below-its-content), any row becomes exact |
| Double-clicks the edge               | `null`, so the row gets the height of your stylesheet again. A stylesheet that gives rows an exact height can still cut off its content                                                                                      |

Dragging works only while the editor is editable. A drag ends without a change when the editor becomes read-only, and works again after `setEditable(true)`. A click on the edge without a drag changes nothing.

## Copy exact rows to Word

Word pastes a row as an exact row only when the copied HTML has `mso-height-rule: exactly` on it. To write that rule on each exact row the editor copies, set the table row option `wordClipboard` to `true`. `getHTML()` does not have the rule.

```ts
TableKit.configure({
  tableRow: { wordClipboard: true },
})
```

The option sets the editor's `clipboardSerializer`, and the editor uses only one. A `clipboardSerializer` of your own in `editorProps` or in an extension with a higher priority runs instead, so the Word rule stays off. One in an extension with a lower priority is not used while the option is on.

## Options

Pass these under `table` in `TableKit.configure()`, or to `Table.configure()`.

| Option         | Type      | Default | Description                                                                           |
| -------------- | --------- | ------- | ------------------------------------------------------------------------------------- |
| `rowResizable` | `boolean` | `false` | Lets the user drag the bottom edge of a row, and double-click it to remove the height |
| `handleWidth`  | `number`  | `5`     | How close to an edge in pixels the pointer has to be. Columns use it too              |
