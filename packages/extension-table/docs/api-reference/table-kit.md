---
description: The options of TableKit, and how to leave out or replace one of its table nodes.
---

# TableKit

TableKit registers the nodes a table is made of in one extension: [Table](./table.md), [TableRow](./table-row.md), [TableCell](./table-cell.md) and [TableHeader](./table-header.md).

## Options

`TableKit` has one option per node. It takes the options of that node, or `false` to leave the node out:

| Option        | Type                                   | Default | Description                                                     |
| ------------- | -------------------------------------- | ------- | --------------------------------------------------------------- |
| `table`       | `Partial<TableOptions> \| false`       | `{}`    | Options of [Table](./table.md#options), or `false`              |
| `tableRow`    | `Partial<TableRowOptions> \| false`    | `{}`    | Options of [TableRow](./table-row.md#options), or `false`       |
| `tableCell`   | `Partial<TableCellOptions> \| false`   | `{}`    | Options of [TableCell](./table-cell.md#options), or `false`     |
| `tableHeader` | `Partial<TableHeaderOptions> \| false` | `{}`    | Options of [TableHeader](./table-header.md#options), or `false` |

```ts
TableKit.configure({ table: { resizable: true } })
```

## Leave a node out

A node you leave out needs a replacement with the same name, because the other nodes refer to it. The exception is `tableHeader`: [Tables without header cells](../cells/header-cells.md#tables-without-header-cells) shows what else to change.

## Use an extended node

To change a node beyond its options, extend it, leave the original out of `TableKit`, and register the extended node next to it:

```ts
import { TableCell, TableKit } from '@tiptap/extension-table'

const CustomTableCell = TableCell.extend({
  // your changes
})

const extensions = [TableKit.configure({ tableCell: false }), CustomTableCell]
```

[Custom cell attributes](../cells/custom-attributes.md) shows the attribute case in full.

## Import

`TableKit` and the nodes come from `@tiptap/extension-table`. Each also has an entry point of its own:

| Import        | From                             |
| ------------- | -------------------------------- |
| `TableKit`    | `@tiptap/extension-table/kit`    |
| `Table`       | `@tiptap/extension-table/table`  |
| `TableRow`    | `@tiptap/extension-table/row`    |
| `TableCell`   | `@tiptap/extension-table/cell`   |
| `TableHeader` | `@tiptap/extension-table/header` |
