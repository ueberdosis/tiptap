# TableKit

TableKit adds the four nodes a table is made of in one extension: Table, TableRow, TableCell and TableHeader. This page lists its options and shows how to replace a node with your own version. [Install tables](../install.md) has the complete example.

## Use TableKit

TableKit comes from the package `@tiptap/extension-table`. Add it to the extensions of your editor. Without `configure()`, every table node keeps its defaults, such as columns the user cannot resize:

```ts
import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit],
})
```

`.editor` stands for the element the editor goes in.

## Configure the table nodes

TableKit takes one key per node: `table`, `tableRow`, `tableCell` and `tableHeader`. An object passes options to that node. This editor lets the user resize columns and gives every cell a class:

```ts
TableKit.configure({
  table: { resizable: true },
  tableCell: { HTMLAttributes: { class: 'cell' } },
})
```

| Option        | Type                                   | Default             | Description                                                                               |
| ------------- | -------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------- |
| `table`       | `Partial<TableOptions> \| false`       | The node's defaults | Options of [Table extension](./table.md#options), or `false` to leave it out              |
| `tableRow`    | `Partial<TableRowOptions> \| false`    | The node's defaults | Options of [TableRow extension](./table-row.md#options), or `false` to leave it out       |
| `tableCell`   | `Partial<TableCellOptions> \| false`   | The node's defaults | Options of [TableCell extension](./table-cell.md#options), or `false` to leave it out     |
| `tableHeader` | `Partial<TableHeaderOptions> \| false` | The node's defaults | Options of [TableHeader extension](./table-header.md#options), or `false` to leave it out |

`false` leaves a node out, so that you can register your own version of it instead, as [Use an extended node](#use-an-extended-node) shows. Table, TableRow and TableCell need each other, because a table holds rows and a row holds cells. So when you leave out `table`, `tableRow` or `tableCell` and add no replacement, the editor has no valid table.

To build tables without header cells, leave out `tableHeader` and replace `tableRow` with a row that holds only ordinary cells. [Tables without header cells](../structure/header-cells.md#tables-without-header-cells) has the code.

## Use an extended node

To change a table node beyond its options, such as adding an attribute, extend the node and set its TableKit key to `false`. The editor then gets your node instead of the original one. This cell has a `backgroundColor` attribute:

```ts
import { Editor } from '@tiptap/core'
import { TableCell, TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: element => element.getAttribute('data-background-color'),
        renderHTML: attributes =>
          attributes.backgroundColor
            ? {
                'data-background-color': attributes.backgroundColor,
                style: `background-color: ${attributes.backgroundColor}`,
              }
            : {},
      },
    }
  },
})

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [StarterKit, TableKit.configure({ tableCell: false }), CustomTableCell],
})
```

[Cell attributes](../appearance/cell-attributes.md#add-your-own-attribute) shows how the user sets such an attribute.

## Import one node

Each table node also has an entry point of its own, `@tiptap/extension-table/<node>`, for an editor that registers the nodes one by one instead of TableKit. They are the same nodes as the ones TableKit adds:

```ts
import { Table } from '@tiptap/extension-table/table'
import { TableRow } from '@tiptap/extension-table/row'
import { TableCell } from '@tiptap/extension-table/cell'
import { TableHeader } from '@tiptap/extension-table/header'

const extensions = [Table, TableRow, TableCell, TableHeader]
```

A table needs `Table`, `TableRow` and `TableCell`. `TableHeader` can stay out only in an editor without header cells, as [Tables without header cells](../structure/header-cells.md#tables-without-header-cells) shows.
