---
description: The options and attributes of TableCell, and how to limit what a cell may hold.
---

# TableCell

`TableCell` is the node for an ordinary cell of a table, with the name `tableCell` in JSON and commands. It holds blocks, such as paragraphs and lists.

## Import

`TableKit` already contains `TableCell`. Import it to [extend it](./table-kit.md#replace-a-node), or to add the nodes without the kit:

```ts
import { TableCell } from '@tiptap/extension-table'
```

## Options

Set the options through `TableKit`:

```ts
TableKit.configure({
  tableCell: { HTMLAttributes: { class: 'my-cell' } },
})
```

| Option            | Type                  | Default | Description                                                                                                                                                                      |
| ----------------- | --------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HTMLAttributes`  | `Record<string, any>` | `{}`    | HTML attributes for each `<td>`, such as `{ class: 'my-cell' }`                                                                                                                  |
| `clipToRowHeight` | `boolean`             | `false` | [Cuts off content](../size/clipped-content.md#cut-off-content) that does not fit a row with an exact height, except in cells that span several rows. Set it on `tableHeader` too |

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

The types of `padding` and `borders` are exported:

```ts
type CellPadding = { top?: number; right?: number; bottom?: number; left?: number }
type CellBorders = { top?: string; bottom?: string; start?: string; end?: string }
```

## Limit the content

To allow only plain paragraphs in cells, without lists or headings, set `content` on both kinds of cells:

```ts
import { TableCell, TableHeader, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const ParagraphCell = TableCell.extend({ content: 'paragraph+' })
const ParagraphHeader = TableHeader.extend({ content: 'paragraph+' })

const extensions = [
  StarterKit,
  TableKit.configure({ tableCell: false, tableHeader: false }),
  ParagraphCell,
  ParagraphHeader,
]
```

Buttons for lists and headings then do nothing in a cell. `'paragraph+'` means one or more paragraphs.

> [!WARNING]
> **Lists and headings break such a table.** Remove them from the cells of stored documents before you add the limit.
>
> - When you load HTML with a list or a heading in a cell, or the user pastes a list with several items there, the table splits into pieces.
> - When someone opens a shared document of the Collaboration extension, cells that hold a list or a heading are deleted for everyone.
