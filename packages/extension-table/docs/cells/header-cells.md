---
description: Turn the first row, the first column or single cells into header cells, or build tables without them.
---

# Header cells

Header cells label the rows or columns of a table. They are `tableHeader` nodes, rendered as `<th>` instead of `<td>`, and a table can have a header row, a header column, single header cells, or none.

This demo shows header rows, header columns and single header cells:

- Header cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableHeaderCells)

A header cell has the same attributes as an ordinary cell, so a cell keeps its content, width and alignment when it turns into a header cell or back.

## Header row

`toggleHeaderRow()` turns the first row of the table into header cells. When every cell of the first row is a header cell already, it turns them back into ordinary cells. When only some of them are, it turns the whole row into header cells.

```ts
editor.chain().focus().toggleHeaderRow().run()
```

The command acts on the first row of the table the cursor is in, not on the row of the cursor. A table from `insertTable()` starts with a header row unless you pass `withHeaderRow: false`, as [Insert a table](../rows-and-columns/add-and-delete.md#insert-a-table) shows.

## Header column

`toggleHeaderColumn()` does the same for the first column, so a table can label its rows:

```ts
editor.chain().focus().toggleHeaderColumn().run()
```

When a table has both a header row and a header column, the top-left cell belongs to both. Turning one of them off leaves that cell a header cell, because it still labels the other.

## Single header cells

`toggleHeaderCell()` turns the selected cells into header cells, anywhere in the table. When some of them are header cells already, it turns only those back into ordinary cells and leaves the others as they are. Without a [cell selection](./select.md), it acts on the cell of the cursor.

```ts
editor.chain().focus().toggleHeaderCell().run()
```

## Tables without header cells

To allow no header cells, leave out `tableHeader` and register a `tableRow` that holds only ordinary cells. The default `tableRow` has the content `(tableCell | tableHeader)*`, which names `tableHeader`, so the row has to change together with the node. Insert tables with `withHeaderRow: false`:

```ts
import { TableKit, TableRow } from '@tiptap/extension-table'

const extensions = [
  // StarterKit and the rest of your extensions
  TableKit.configure({ tableHeader: false, tableRow: false }),
  TableRow.extend({ content: 'tableCell*' }),
]

editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: false }).run()
```

[Install tables](../install.md#complete-example) has the complete example with the editor.

## Commands

Each command returns `true` when it ran and `false` when it could not run.

### toggleHeaderRow()

Turns the first row of the table into header cells, or back into ordinary cells. Takes no arguments. Returns `false` outside a table.

### toggleHeaderColumn()

Turns the first column of the table into header cells, or back into ordinary cells. Takes no arguments. Returns `false` outside a table.

### toggleHeaderCell()

Turns the selected cells into header cells, or turns the header cells among them back into ordinary cells. Takes no arguments. Returns `false` outside a table.
