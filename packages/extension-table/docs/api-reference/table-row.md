---
description: The TableRow node, its row height attribute and its options.
---

# TableRow

TableRow is the node for a row of a table. It holds the cells and header cells of the row.

## Import

[TableKit](./table-kit.md) adds TableRow together with the other table nodes, and [Install tables](../install.md) shows how. To register it alone, import it from its own entry point:

```ts
import { TableRow } from '@tiptap/extension-table/row'
```

The node is named `tableRow` and renders as `<tr>`. Its content is `(tableCell | tableHeader)*`, so a row holds cells and header cells in any order. To allow only ordinary cells, see [Tables without header cells](../cells/header-cells.md#tables-without-header-cells).

## Attributes

| Attribute   | Type                                                                        | Default | HTML                                                                                            | Description                                                                  |
| ----------- | --------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `rowHeight` | `{ rule: 'auto' } \| { rule: 'atLeast' \| 'exact', value: number } \| null` | `null`  | `data-tt-height-rule` on `<tr>`, plus `height` and `--tt-table-row-exact-height` in its `style` | The row's height in pixels, with its rule. See [Heights](../size/heights.md) |

## Options

Pass options under `tableRow` in `TableKit.configure()`, or to `TableRow.configure()`.

| Option           | Type                  | Default | Description                                                                                                          |
| ---------------- | --------------------- | ------- | -------------------------------------------------------------------------------------------------------------------- |
| `HTMLAttributes` | `Record<string, any>` | `{}`    | Attributes for every `<tr>` element, such as a class                                                                 |
| `wordClipboard`  | `boolean`             | `false` | Writes Word's exact row rule into copied HTML. See [Heights in HTML](../guides/html-and-markdown.md#heights-in-html) |

## See also

Related pages:

- [Table](./table.md) for the table node and the commands.
- [Add and delete rows and columns](../rows-and-columns/add-and-delete.md) for the commands that work on rows.
