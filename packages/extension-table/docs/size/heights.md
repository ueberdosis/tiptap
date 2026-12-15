---
description: Give table rows a minimum or an exact height, let users drag rows taller, and keep exact heights when copying to Word.
---

# Heights

Give a table row a minimum or an exact height, or let the user drag its bottom edge. Without a height, a row is as tall as its content.

This demo sets row heights and lets you drag them:

- Heights: [Demo](https://embed.tiptap.dev/preview/Nodes/TableRowHeights)

## Set or remove a height

To give a row a height, set its `rowHeight` attribute. This makes the row with the cursor, or every row with a selected cell, at least 60 pixels tall:

```ts
editor
  .chain()
  .focus()
  .updateAttributes('tableRow', { rowHeight: { rule: 'atLeast', value: 60 } })
  .run()
```

The `rule` decides what happens when the content needs more space:

| Value                            | The row                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `{ rule: 'atLeast', value: 60 }` | Grows with its content                                                                                                         |
| `{ rule: 'exact', value: 60 }`   | Stays at 60 pixels and cuts off the rest, with [`clipToRowHeight`](./clipped-content.md) on. Without that option, it grows too |
| `{ rule: 'auto' }`               | Is as tall as its content, even when your stylesheet sets a height                                                             |
| `null`                           | Has no height of its own, so your stylesheet or the content decides                                                            |

To show the current height in a toolbar, read it from the row with the cursor:

```ts
const { rowHeight } = editor.getAttributes('tableRow')
```

When the user pastes rows into an existing table, the pasted rows lose their heights. To set heights in CSS instead, see [Advanced table styles](../guides/advanced-styles.md#give-rows-a-height-in-a-stylesheet).

## Resize by dragging

To let the user drag the bottom edge of a row, set the table option `rowResizable` to `true`. The handle is visible only with the CSS of the [complete stylesheet](../guides/style.md#a-complete-stylesheet):

```ts
TableKit.configure({
  table: { rowResizable: true },
})
```

A drag stores the new height on the row. An exact row stays exact, and any other row gets `atLeast`, so its content stays visible. A double click on the edge removes the height.

To let the user make a row shorter than its content, see [Let users drag a row below its content](./clipped-content.md#let-users-drag-a-row-below-its-content).

## Copy exact rows to Word

Word gives a pasted row an exact height only when the copied HTML asks for it. To add that to exact rows the user copies, turn on `wordClipboard`:

```ts
TableKit.configure({
  tableRow: { wordClipboard: true },
})
```

The option sets the editor's `clipboardSerializer`, which turns copied content into HTML. An editor uses only one, so do not combine the option with a `clipboardSerializer` of your own.

## Options

Pass these to `TableKit.configure()`, under the node in the second column:

| Option          | Under      | Type      | Default | Description                                                                |
| --------------- | ---------- | --------- | ------- | -------------------------------------------------------------------------- |
| `rowResizable`  | `table`    | `boolean` | `false` | Lets the user drag the bottom edge of a row                                |
| `handleWidth`   | `table`    | `number`  | `5`     | How close to the edge the pointer has to be, in pixels. Columns use it too |
| `wordClipboard` | `tableRow` | `boolean` | `false` | Keeps exact rows exact when the user copies them to Word                   |
