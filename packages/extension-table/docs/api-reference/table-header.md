# TableHeader extension

TableHeader is the node for a header cell, which labels a row or a column of a table. It renders as `<th>` and has the same attributes as an ordinary cell.

## Install

TableHeader is part of the `@tiptap/extension-table` package. [Install tables](../install.md) adds it with [TableKit](./table-kit.md) and has the complete example. To register the node without TableKit, import it from its own entry point:

```ts
import { TableHeader } from '@tiptap/extension-table/header'
```

## The node

TableHeader is named `tableHeader` and renders as `<th>`. Like an ordinary cell, it holds one or more blocks, so its content is `block+`. When the editor reads an empty `<th></th>`, it fills the cell with an empty paragraph. Since Tiptap 3.29.0.

The commands that turn cells into header cells and back are on [Header cells](../structure/header-cells.md). An editor can leave TableHeader out, which [Tables without header cells](../structure/header-cells.md#tables-without-header-cells) shows.

## Attributes

Each header cell stores these attributes in the document, the same as [TableCell extension](./table-cell.md#attributes):

| Attribute  | Type                                    | Default | Description                                       |
| ---------- | --------------------------------------- | ------- | ------------------------------------------------- |
| `colspan`  | `number`                                | `1`     | How many columns the cell spans                   |
| `rowspan`  | `number`                                | `1`     | How many rows the cell spans                      |
| `colwidth` | `number[] \| null`                      | `null`  | The width in pixels of each column the cell spans |
| `align`    | `'left' \| 'center' \| 'right' \| null` | `null`  | The text alignment                                |

## Options

Pass these options under `tableHeader` in `TableKit.configure()`, or to `TableHeader.configure()`.

| Option           | Type                  | Default | Description                                          |
| ---------------- | --------------------- | ------- | ---------------------------------------------------- |
| `HTMLAttributes` | `Record<string, any>` | `{}`    | Attributes for every `<th>` element, such as a class |

## Source code

[packages/extension-table/src/header/](https://github.com/ueberdosis/tiptap/blob/main/packages/extension-table/src/header)
