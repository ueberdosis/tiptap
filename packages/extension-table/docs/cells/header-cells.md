---
description: Turn table rows, columns or single cells into header cells, or build tables without them.
---

# Header cells

Mark the cells that label a row or column as header cells. They render as `<th>` instead of `<td>`, and your stylesheet decides how they look.

In this demo, click a cell and turn the first row, the first column or only that cell into header cells:

- Header cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableHeaderCells)

## Header row

To turn the first row into header cells, or back into ordinary cells, call `toggleHeaderRow()` while the cursor is anywhere in the table:

```ts
editor.chain().focus().toggleHeaderRow().run()
```

A new table has a header row. To insert one without it, pass `withHeaderRow: false`:

```ts
editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: false }).run()
```

## Header column

To do the same with the first column, call `toggleHeaderColumn()`:

```ts
editor.chain().focus().toggleHeaderColumn().run()
```

A table can have both a header row and a header column.

## Single cells

To turn the [selected cells](./select.md), or the cell with the cursor, into header cells or back, call `toggleHeaderCell()`:

```ts
editor.chain().focus().toggleHeaderCell().run()
```

## Tables without header cells

To forbid header cells, leave `TableHeader` out of `TableKit`, and change the row and the cell. The row then accepts only ordinary cells, and the cell also reads `<th>`, so header cells in pasted HTML become ordinary cells:

```ts
import { TableCell, TableKit, TableRow } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const CustomTableRow = TableRow.extend({
  content: 'tableCell*',
})

const CustomTableCell = TableCell.extend({
  parseHTML() {
    return [...(this.parent?.() ?? []), { tag: 'th' }]
  },
})

const extensions = [
  StarterKit,
  TableKit.configure({ tableRow: false, tableCell: false, tableHeader: false }),
  CustomTableRow,
  CustomTableCell,
]
```

Always insert tables with `withHeaderRow: false` in this editor, because `insertTable()` throws an error otherwise.

> [!WARNING]
> **Stored header cells are lost.** In this editor, a JSON document with header cells loads as an empty document, and opening a shared document of the Collaboration extension deletes its header cells for everyone. Change the type `tableHeader` to `tableCell` in these documents first. Markdown with a table cannot be loaded, because its first row always holds header cells.
