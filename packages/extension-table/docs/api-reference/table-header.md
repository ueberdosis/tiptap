---
description: The TableHeader node for header cells, with its attributes and options.
---

# TableHeader

TableHeader is the node for a header cell, which labels a row or a column of a table. It has the same attributes and options as an ordinary cell.

## Import

[TableKit](./table-kit.md) adds TableHeader together with the other table nodes, and [Install tables](../install.md) shows how. To register it alone, import it from its own entry point:

```ts
import { TableHeader } from '@tiptap/extension-table/header'
```

The node is named `tableHeader` and renders as `<th>`. Its content is `block+`. When the editor reads an empty `<th></th>`, it fills the cell with an empty paragraph. The commands that turn cells into header cells and back are on [Header cells](../cells/header-cells.md). An editor can leave TableHeader out, see [TableKit](./table-kit.md#leave-a-node-out).

## Attributes

The same as [TableCell](./table-cell.md#attributes).

| Attribute         | Type                                       | Default | HTML                                                                       | Description                                                                                                                                                |
| ----------------- | ------------------------------------------ | ------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colspan`         | `number`                                   | `1`     | `colspan`, left out when `1`                                               | How many columns the cell spans                                                                                                                            |
| `rowspan`         | `number`                                   | `1`     | `rowspan`, left out when `1`                                               | How many rows the cell spans                                                                                                                               |
| `colwidth`        | `number[] \| null`                         | `null`  | `colwidth`, comma separated                                                | The width in pixels of each column the cell spans. In a table with a [width in percent](../size/widths.md#give-a-table-a-width-in-percent), its proportion |
| `align`           | `'left' \| 'center' \| 'right' \| null`    | `null`  | `text-align` in the `style`                                                | The text alignment                                                                                                                                         |
| `verticalAlign`   | `'top' \| 'middle' \| 'bottom' \| null`    | `null`  | `vertical-align` in the `style`                                            | Where the content sits in the height of the row. See [Cell attributes](../cells/attributes.md#vertical-alignment)                                          |
| `backgroundColor` | `string \| null`                           | `null`  | `background-color` or `background` in the `style`                          | A CSS color                                                                                                                                                |
| `padding`         | `{ top?, right?, bottom?, left? } \| null` | `null`  | `--tt-table-cell-padding-top`, `-right`, `-bottom`, `-left` in the `style` | The cell's own padding per side, in pixels. See [Cell padding](../cells/padding.md)                                                                        |
| `borders`         | `{ top?, bottom?, start?, end? } \| null`  | `null`  | `--tt-table-cell-border-top` and so on, in the `style`                     | The cell's own borders as CSS border shorthands. See [Borders](../cells/borders.md)                                                                        |

## Options

Pass options under `tableHeader` in `TableKit.configure()`, or to `TableHeader.configure()`.

| Option            | Type                  | Default | Description                                                                                                                                                                                                                      |
| ----------------- | --------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HTMLAttributes`  | `Record<string, any>` | `{}`    | Attributes for every `<th>` element, such as a class                                                                                                                                                                             |
| `clipToRowHeight` | `boolean`             | `false` | Wraps the content of each header cell in `<div data-tt-cell-content>`, which cuts off content that does not fit in an exact row. A header cell that spans rows is not cut off. See [Clipped content](../size/clipped-content.md) |

## See also

Related pages:

- [Table](./table.md) for the table node and the commands.
