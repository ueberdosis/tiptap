# TableRow extension

TableRow is the node for a row of a table. It holds the cells and header cells of the row, and [TableKit](./table-kit.md) adds it together with the other table nodes.

## Install

TableRow is part of the `@tiptap/extension-table` package. [Install tables](../install.md) adds it with [TableKit](./table-kit.md) and has the complete example. To register the node without TableKit, import it from its own entry point:

```ts
import { TableRow } from '@tiptap/extension-table/row'
```

## The node

TableRow is named `tableRow` and renders as `<tr>`. A row holds cells and header cells in any order, so its content is `(tableCell | tableHeader)*`. To allow only ordinary cells, change the content to `tableCell*`, as [Tables without header cells](../structure/header-cells.md#tables-without-header-cells) shows. The commands that add, delete and move between rows are on [Rows and columns](../structure/rows-and-columns.md).

## Options

Pass these options under `tableRow` in `TableKit.configure()`, or to `TableRow.configure()`.

| Option           | Type                  | Default | Description                                          |
| ---------------- | --------------------- | ------- | ---------------------------------------------------- |
| `HTMLAttributes` | `Record<string, any>` | `{}`    | Attributes for every `<tr>` element, such as a class |

## Source code

[packages/extension-table/src/row/](https://github.com/ueberdosis/tiptap/blob/main/packages/extension-table/src/row)
