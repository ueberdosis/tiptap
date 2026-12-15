---
description: Turn the header row or the header column of a table on or off, make single cells header cells, or build a table without header cells.
---

# Header cells

Mark the first row, the first column or single cells of a table as header cells. Header cells are `<th>` elements, so screen readers announce them with the cells they label.

This demo toggles header cells:

- Header cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableHeaderCells)

## Header row

A table from `insertTable()` starts with a header row. To turn it off or on again, call `toggleHeaderRow()`:

```ts
editor.chain().focus().toggleHeaderRow().run()
```

The command acts on the first row, not on the row with the cursor. When only some cells of that row are header cells, the whole row becomes a header row.

## Header column

To toggle the first column the same way, call `toggleHeaderColumn()`:

```ts
editor.chain().focus().toggleHeaderColumn().run()
```

In a table with both, the corner cell stays a header cell when you turn one of them off.

## Single cells

To toggle the selected cells, or the cell with the cursor, call `toggleHeaderCell()`. When any of them is a header cell, all become ordinary cells. Otherwise all become header cells:

```ts
editor.chain().focus().toggleHeaderCell().run()
```

## Tables without header cells

To forbid header cells, leave out `tableHeader` and `tableRow`, and add a row that holds only ordinary cells. The default row names `tableHeader`, so the editor fails to start when you leave out only the header:

```ts
import { TableKit, TableRow } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const RowWithoutHeaders = TableRow.extend({ content: 'tableCell*' })

const extensions = [
  StarterKit,
  TableKit.configure({ tableHeader: false, tableRow: false }),
  RowWithoutHeaders,
]
```

Then insert tables with `insertTable({ withHeaderRow: false })`, because a header row is the default.
