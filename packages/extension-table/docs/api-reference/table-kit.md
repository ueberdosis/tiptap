---
description: TableKit registers the Table, TableRow, TableCell and TableHeader nodes in one extension, and lets you configure or leave out each one.
---

# TableKit

TableKit registers the four nodes a table is made of in one extension: Table, TableRow, TableCell and TableHeader. [Install tables](../install.md) shows how to add it to an editor.

## Options

TableKit takes one key per node. An object passes options to that node, and `false` leaves the node out. TableKit has no options of its own.

```ts
TableKit.configure({
  table: { resizable: true },
  tableCell: { HTMLAttributes: { class: 'cell' } },
})
```

Each key takes the options of its node:

| Option        | Type                                   | Default             | Description                                                                     |
| ------------- | -------------------------------------- | ------------------- | ------------------------------------------------------------------------------- |
| `table`       | `Partial<TableOptions> \| false`       | The node's defaults | Options of [Table](./table.md#options), or `false` to leave it out              |
| `tableRow`    | `Partial<TableRowOptions> \| false`    | The node's defaults | Options of [TableRow](./table-row.md#options), or `false` to leave it out       |
| `tableCell`   | `Partial<TableCellOptions> \| false`   | The node's defaults | Options of [TableCell](./table-cell.md#options), or `false` to leave it out     |
| `tableHeader` | `Partial<TableHeaderOptions> \| false` | The node's defaults | Options of [TableHeader](./table-header.md#options), or `false` to leave it out |

## Leave a node out

Set a key to `false` to leave that node out. A table holds rows and a row holds cells, so without `table`, `tableRow` or `tableCell` and without a replacement, the editor has no valid table.

Two things depend on TableHeader. The content of TableRow names `tableHeader`, and `insertTable()` with `withHeaderRow: true`, the default, makes header cells. To build tables without header cells, leave out `tableHeader` and replace `tableRow` with a row of only ordinary cells, as [Tables without header cells](../cells/header-cells.md#tables-without-header-cells) shows.

## Use an extended node

To change a node beyond its options, such as adding an attribute, extend it, set its key to `false` and register the extended node next to TableKit. This cell keeps its own attributes and adds one:

```ts
const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      status: { default: null },
    }
  },
})

extensions: [TableKit.configure({ tableCell: false }), CustomTableCell]
```

[Add your own attribute](../cells/custom-attributes.md#add-your-own-attribute) has the complete example, with the HTML it reads and writes.

## Entry points

TableKit comes from `@tiptap/extension-table`, or from `@tiptap/extension-table/kit`. Its extension name is `tableKit`. Each node has an entry point of its own, `@tiptap/extension-table/table`, `/row`, `/cell` and `/header`, with the same nodes the kit adds.
