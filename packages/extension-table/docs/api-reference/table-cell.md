# TableCell extension

TableCell is the node for an ordinary cell of a table. It holds paragraphs and other blocks, and its attributes store how many columns and rows it spans, its column widths and its text alignment.

## Install

TableCell is part of the `@tiptap/extension-table` package. [Install tables](../install.md) adds it with [TableKit](./table-kit.md) and has the complete example. To register the node without TableKit, import it from its own entry point:

```ts
import { TableCell } from '@tiptap/extension-table/cell'
```

## The node

TableCell is named `tableCell` and renders as `<td>`. A cell holds one or more blocks, such as paragraphs and lists, so its content is `block+`. When the editor reads an empty `<td></td>`, it fills the cell with an empty paragraph. Since Tiptap 3.29.0.

Header cells are a node of their own, [TableHeader extension](./table-header.md), with the same attributes and options.

## Attributes

Each cell stores these attributes in the document:

| Attribute  | Type                                    | Default | Description                                                                                                                          |
| ---------- | --------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `colspan`  | `number`                                | `1`     | How many columns the cell spans. See [Merge cells](../structure/select-and-merge-cells.md#merge-cells)                               |
| `rowspan`  | `number`                                | `1`     | How many rows the cell spans                                                                                                         |
| `colwidth` | `number[] \| null`                      | `null`  | The width in pixels of each column the cell spans. See [How widths are stored](../appearance/column-widths.md#how-widths-are-stored) |
| `align`    | `'left' \| 'center' \| 'right' \| null` | `null`  | The text alignment. See [Align text in a cell](../appearance/cell-attributes.md#align-text-in-a-cell)                                |

In HTML, a `colspan` or `rowspan` of 1 is left out. [Add your own attribute](../appearance/cell-attributes.md#add-your-own-attribute) shows how to store more, such as a background color.

## Options

Pass these options under `tableCell` in `TableKit.configure()`, or to `TableCell.configure()`.

| Option           | Type                  | Default | Description                                          |
| ---------------- | --------------------- | ------- | ---------------------------------------------------- |
| `HTMLAttributes` | `Record<string, any>` | `{}`    | Attributes for every `<td>` element, such as a class |

## Source code

[packages/extension-table/src/cell/](https://github.com/ueberdosis/tiptap/blob/main/packages/extension-table/src/cell)
