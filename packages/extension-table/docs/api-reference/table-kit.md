---
description: Add all table nodes with TableKit, configure them, and replace one with your own.
---

# TableKit

`TableKit` is the extension that adds the four nodes of a table at once: [`Table`](./table.md), [`TableRow`](./table-row.md), [`TableCell`](./table-cell.md) and [`TableHeader`](./table-header.md).

## Import

Import the kit from the table package:

```ts
import { TableKit } from '@tiptap/extension-table'
```

The package exports the nodes too, for example to extend one of them:

```ts
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
```

The kit and each node also have an entry point of their own: `@tiptap/extension-table/kit`, `/table`, `/row`, `/cell` and `/header`.

## Options

Each option takes the options of one node, or `false` to leave the node out. This example lets the user resize columns and gives header cells a class:

```ts
TableKit.configure({
  table: { resizable: true },
  tableHeader: { HTMLAttributes: { class: 'my-header' } },
})
```

| Option        | Type                                   | Default | Description                                           |
| ------------- | -------------------------------------- | ------- | ----------------------------------------------------- |
| `table`       | `Partial<TableOptions> \| false`       | `{}`    | [Options of `Table`](./table.md#options)              |
| `tableRow`    | `Partial<TableRowOptions> \| false`    | `{}`    | [Options of `TableRow`](./table-row.md#options)       |
| `tableCell`   | `Partial<TableCellOptions> \| false`   | `{}`    | [Options of `TableCell`](./table-cell.md#options)     |
| `tableHeader` | `Partial<TableHeaderOptions> \| false` | `{}`    | [Options of `TableHeader`](./table-header.md#options) |

## Replace a node

To use an extended node, leave the original out of the kit with `false` and add yours next to it. This row stores the ID of a product:

```ts
import { TableKit, TableRow } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const ProductRow = TableRow.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      productId: {
        default: null,
        parseHTML: element => element.getAttribute('data-product-id'),
        renderHTML: attributes =>
          attributes.productId ? { 'data-product-id': attributes.productId } : {},
      },
    }
  },
})

const extensions = [
  StarterKit,
  TableKit.configure({ tableRow: false }),
  ProductRow.configure({ HTMLAttributes: { class: 'my-row' } }),
]
```

Keep `...this.parent?.()`, because it brings the other attributes of the node. Options of the node go to your own node, as the last line shows.

For an attribute on cells, see [Custom cell attributes](../cells/custom-attributes.md).

## Leave a node out

A table needs its row and both kinds of cells, so leaving one out without a replacement throws an error when the editor starts. To do without header cells, also change the row and the cell, as [Tables without header cells](../cells/header-cells.md#tables-without-header-cells) shows.
