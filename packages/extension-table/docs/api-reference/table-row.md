---
description: The options and the attribute of the TableRow node.
---

# TableRow

TableRow is the node for one row of a table. It holds the cells of the row and renders as `<tr>`.

## Import

[`TableKit`](./table-kit.md) adds `TableRow` together with the other table nodes. To register it on its own, import it from its entry point:

```ts
import { TableRow } from '@tiptap/extension-table/row'
```

A row holds ordinary cells and header cells in any order.

## Attributes

| Attribute   | Type                | Default | Description                                                                                                           | HTML                                                                                                              |
| ----------- | ------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `rowHeight` | `RowHeight \| null` | `null`  | The height of the row, or `null` when the row sets none. See [Row heights](../size/heights.md#set-or-remove-a-height) | `data-tt-height-rule` and a `style` with `height` and `--tt-table-row-exact-height` on `<tr>`, only with a height |

`RowHeight` is one of these:

| Value                                | The row                                                                                                                                                   |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{ rule: 'auto' }`                   | Is as tall as its content                                                                                                                                 |
| `{ rule: 'atLeast', value: number }` | Is at least `value` pixels tall, and taller when the content needs it                                                                                     |
| `{ rule: 'exact', value: number }`   | Is exactly `value` pixels tall and cuts off the rest, with [`clipToRowHeight`](../size/clipped-content.md) on. Without it, the row grows with its content |

## Options

Pass options under `tableRow` in `TableKit.configure()`, or to `TableRow.configure()`.

| Option           | Type                  | Default | Description                                                                                                                                                  |
| ---------------- | --------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `HTMLAttributes` | `Record<string, any>` | `{}`    | Attributes for the `<tr>` element, in the editor and in `getHTML()`                                                                                          |
| `wordClipboard`  | `boolean`             | `false` | Marks exact rows in the HTML the editor copies, so Word pastes them as exact rows. See [Copy exact rows to Word](../size/heights.md#copy-exact-rows-to-word) |
