---
description: The options and attributes of TableHeader.
---

# TableHeader

`TableHeader` is the node for a header cell of a table, with the name `tableHeader` in JSON and commands. It holds blocks, such as paragraphs and lists.

## Import

`TableKit` already contains `TableHeader`. Import it to [extend it](./table-kit.md#replace-a-node), or to add the nodes without the kit:

```ts
import { TableHeader } from '@tiptap/extension-table'
```

## Options

Set the options through `TableKit`:

```ts
TableKit.configure({
  tableHeader: { HTMLAttributes: { class: 'my-header' } },
})
```

| Option            | Type                  | Default | Description                                                                                                                                                                    |
| ----------------- | --------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `HTMLAttributes`  | `Record<string, any>` | `{}`    | HTML attributes for each `<th>`, such as `{ class: 'my-header' }`                                                                                                              |
| `clipToRowHeight` | `boolean`             | `false` | [Cuts off content](../size/clipped-content.md#cut-off-content) that does not fit a row with an exact height, except in cells that span several rows. Set it on `tableCell` too |

## Attributes

| Attribute         | Type                                    | Default | Description                                                                                                                      | HTML                                                   |
| ----------------- | --------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `align`           | `'left' \| 'center' \| 'right' \| null` | `null`  | [Text alignment](../cells/attributes.md#text-alignment)                                                                          | `text-align` in the `style`                            |
| `verticalAlign`   | `'top' \| 'middle' \| 'bottom' \| null` | `null`  | [Place of the content](../cells/attributes.md#vertical-alignment) in the height of the row                                       | `vertical-align` in the `style`                        |
| `backgroundColor` | `string \| null`                        | `null`  | [Background color](../cells/attributes.md#background-color), as a CSS color                                                      | `background-color` in the `style`                      |
| `padding`         | `CellPadding \| null`                   | `null`  | [Padding](../cells/padding.md#selected-cells) that the cell sets itself, in pixels per side                                      | `--tt-table-cell-padding-top` and so on in the `style` |
| `borders`         | `CellBorders \| null`                   | `null`  | [Borders](../cells/borders.md#selected-cells) that the cell sets itself, as a CSS border per side                                | `--tt-table-cell-border-top` and so on in the `style`  |
| `colspan`         | `number`                                | `1`     | Number of columns the cell covers, set by [merging cells](../cells/merge-and-split.md)                                           | `colspan`, left out when it is 1                       |
| `rowspan`         | `number`                                | `1`     | Number of rows the cell covers, set by [merging cells](../cells/merge-and-split.md)                                              | `rowspan`, left out when it is 1                       |
| `colwidth`        | `number[] \| null`                      | `null`  | [Width](../size/widths.md) of each column the cell covers, in pixels. In a table with a width in percent, the numbers are shares | `colwidth`, such as `120,80`                           |

The types `CellPadding` and `CellBorders` are the same as for [TableCell](./table-cell.md#attributes).

## Limit the content

To allow only plain paragraphs in header cells, limit both kinds of cells, as [TableCell](./table-cell.md#limit-the-content) shows.
