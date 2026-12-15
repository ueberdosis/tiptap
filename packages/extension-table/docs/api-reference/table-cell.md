---
description: The options and attributes of the TableCell node.
---

# TableCell

TableCell is the node for an ordinary cell. It holds the content of the cell and renders as `<td>`.

## Import

[`TableKit`](./table-kit.md) adds `TableCell` together with the other table nodes. To register it on its own, import it from its entry point:

```ts
import { TableCell } from '@tiptap/extension-table/cell'
```

A cell holds one or more blocks. To allow less, [extend](./table-kit.md#use-an-extended-node) `TableCell` and `TableHeader` with your own `content`, such as `'paragraph+'`. Pasting a block that the cell does not allow can then split the table in two. [TableHeader](./table-header.md) has the same attributes and options and renders as `<th>`.

## Attributes

Set an attribute with the command linked in the description, or with `updateAttributes('tableCell', { ... })`.

| Attribute         | Type                                       | Default | Description                                                                                                                                                                          | HTML                                                                                     |
| ----------------- | ------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `colspan`         | `number`                                   | `1`     | The number of columns the cell spans. See [Merge and split cells](../cells/merge-and-split.md)                                                                                       | `colspan`, left out when it is `1`                                                       |
| `rowspan`         | `number`                                   | `1`     | The number of rows the cell spans. See [Merge and split cells](../cells/merge-and-split.md)                                                                                          | `rowspan`, left out when it is `1`                                                       |
| `colwidth`        | `number[] \| null`                         | `null`  | The width of each column the cell spans, in pixels, or `null` for none. In a table with a width in percent, the numbers are shares. See [Table and column widths](../size/widths.md) | `colwidth`, comma separated                                                              |
| `align`           | `'left' \| 'center' \| 'right' \| null`    | `null`  | The alignment of the text. See [Cell attributes](../cells/attributes.md#commands)                                                                                                    | `text-align` in the `style`                                                              |
| `verticalAlign`   | `'top' \| 'middle' \| 'bottom' \| null`    | `null`  | Where the content sits in the height of the row. See [Cell attributes](../cells/attributes.md#commands)                                                                              | `vertical-align` in the `style`                                                          |
| `backgroundColor` | `string \| null`                           | `null`  | A CSS color for the background of the cell. See [Cell attributes](../cells/attributes.md#commands)                                                                                   | `background-color` in the `style`                                                        |
| `padding`         | `{ top?, right?, bottom?, left? } \| null` | `null`  | The padding of the cell per side, in pixels. See [Cell padding](../cells/padding.md#commands)                                                                                        | `--tt-table-cell-padding-top`, `--tt-table-cell-padding-right` and so on, in the `style` |
| `borders`         | `{ top?, bottom?, start?, end? } \| null`  | `null`  | The borders of the cell as CSS border shorthands. See [Borders](../cells/borders.md#commands)                                                                                        | `--tt-table-cell-border-top`, `--tt-table-cell-border-start` and so on, in the `style`   |

To store an attribute of your own, see [Custom cell attributes](../cells/custom-attributes.md).

## Options

Pass options under `tableCell` in `TableKit.configure()`, or to `TableCell.configure()`.

| Option            | Type                  | Default | Description                                                                                                                                                                                                   |
| ----------------- | --------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HTMLAttributes`  | `Record<string, any>` | `{}`    | Attributes for the `<td>` element, in the editor and in `getHTML()`                                                                                                                                           |
| `clipToRowHeight` | `boolean`             | `false` | Wraps the content of the cell, so a row with an exact height cuts off what does not fit. A cell that spans rows is not cut off. See [Content taller than its row](../size/clipped-content.md#cut-off-content) |
