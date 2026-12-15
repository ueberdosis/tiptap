---
description: The TableCell node, its attributes and its options.
---

# TableCell

TableCell is the node for an ordinary cell of a table. It holds paragraphs and other blocks.

## Import

[TableKit](./table-kit.md) adds TableCell together with the other table nodes, and [Install tables](../install.md) shows how. To register it alone, import it from its own entry point:

```ts
import { TableCell } from '@tiptap/extension-table/cell'
```

The node is named `tableCell` and renders as `<td>`. Its content is `block+`. When the editor reads an empty `<td></td>`, it fills the cell with an empty paragraph. Header cells are a node of their own, [TableHeader](./table-header.md), with the same attributes and options.

## Attributes

| Attribute         | Type                                       | Default | HTML                                                                       | Description                                                                                                                                                                                 |
| ----------------- | ------------------------------------------ | ------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colspan`         | `number`                                   | `1`     | `colspan`, left out when `1`                                               | How many columns the cell spans. See [Merge and split](../cells/merge-and-split.md#merge-cells)                                                                                             |
| `rowspan`         | `number`                                   | `1`     | `rowspan`, left out when `1`                                               | How many rows the cell spans                                                                                                                                                                |
| `colwidth`        | `number[] \| null`                         | `null`  | `colwidth`, comma separated                                                | The width in pixels of each column the cell spans. In a table with a [width in percent](../size/widths.md#give-a-table-a-width-in-percent), its proportion. See [Widths](../size/widths.md) |
| `align`           | `'left' \| 'center' \| 'right' \| null`    | `null`  | `text-align` in the `style`                                                | The text alignment. See [Cell attributes](../cells/attributes.md)                                                                                                                           |
| `verticalAlign`   | `'top' \| 'middle' \| 'bottom' \| null`    | `null`  | `vertical-align` in the `style`                                            | Where the content sits in the height of the row. See [Cell attributes](../cells/attributes.md#align-content-vertically)                                                                     |
| `backgroundColor` | `string \| null`                           | `null`  | `background-color` or `background` in the `style`                          | A CSS color. See [Give a cell a background color](../cells/attributes.md#give-a-cell-a-background-color)                                                                                    |
| `padding`         | `{ top?, right?, bottom?, left? } \| null` | `null`  | `--tt-table-cell-padding-top`, `-right`, `-bottom`, `-left` in the `style` | The cell's own padding per side, in pixels. See [Cell padding](../cells/padding.md)                                                                                                         |
| `borders`         | `{ top?, bottom?, start?, end? } \| null`  | `null`  | `--tt-table-cell-border-top` and so on, in the `style`                     | The cell's own borders as CSS border shorthands. See [Borders](../cells/borders.md)                                                                                                         |

## Options

Pass options under `tableCell` in `TableKit.configure()`, or to `TableCell.configure()`.

| Option            | Type                  | Default | Description                                                                                                                                                                                                        |
| ----------------- | --------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `HTMLAttributes`  | `Record<string, any>` | `{}`    | Attributes for every `<td>` element, such as a class                                                                                                                                                               |
| `clipToRowHeight` | `boolean`             | `false` | Wraps the content of each cell in `<div data-tt-cell-content>`, which cuts off content that does not fit in an exact row. A cell that spans rows is not cut off. See [Clipped content](../size/clipped-content.md) |

## See also

Related pages:

- [Table](./table.md) for the table node and the commands.
- [Add your own attribute](../cells/custom-attributes.md#add-your-own-attribute) to store more on a cell.
