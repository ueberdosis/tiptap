# Header cells

Header cells label the rows or columns of a table. They are TableHeader nodes, rendered as `<th>` instead of `<td>`. A table can have a header row, a header column or single header cells, or none at all.

Put the cursor in any cell and click Toggle header row: the first row turns into header cells. Click it again to turn them back.

- Header cells: [Demo](https://embed.tiptap.dev/preview/Nodes/TableHeaderCells)

The examples call the commands on `editor`, the editor of the [complete example](../install.md#complete-example). They run each command in a chain, `editor.chain().focus().toggleHeaderRow().run()`, which first puts the cursor back into the editor, as a toolbar button needs. A header cell has the same attributes as an ordinary cell, so a cell keeps its content, width and alignment when it turns into a header cell or back.

## Header row

`toggleHeaderRow()` turns the first row of the table into header cells. When every cell of the first row is a header cell already, it turns them back into ordinary cells:

```ts
editor.chain().focus().toggleHeaderRow().run()
```

The command acts on the first row of the table the cursor is in, not on the row of the cursor. A new table from `insertTable()` starts with a header row unless you pass `withHeaderRow: false`, as [Insert a table](./rows-and-columns.md#insert-a-table) shows.

## Header column

`toggleHeaderColumn()` does the same for the first column, so a table can label its rows:

```ts
editor.chain().focus().toggleHeaderColumn().run()
```

When a table has both a header row and a header column, the top-left cell belongs to both. Turning one of them off leaves that cell a header cell, because it still labels the other.

## Single header cells

`toggleHeaderCell()` turns the selected cells into header cells, anywhere in the table. When some of them are header cells already, it turns only those back into ordinary cells and leaves the others as they are:

```ts
editor.chain().focus().toggleHeaderCell().run()
```

Without a [cell selection](./select-and-merge-cells.md#select-cells), the command acts on the cell of the cursor.

## Tables without header cells

To allow no header cells at all, leave out the TableHeader node and register a TableRow that holds only ordinary cells. The `content` of a node says which nodes it may hold: the default TableRow has `(tableCell | tableHeader)*`, any number of both kinds of cells, and `tableCell*` allows only ordinary cells. Both changes go together, because the editor fails to start when a row names `tableHeader` and that node is missing. A table you insert then needs `withHeaderRow: false`:

```ts
import { Editor } from '@tiptap/core'
import { TableKit, TableRow } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

const editor = new Editor({
  element: document.querySelector('.editor'),
  extensions: [
    StarterKit,
    TableKit.configure({ tableHeader: false, tableRow: false }),
    TableRow.extend({ content: 'tableCell*' }),
  ],
})

editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: false }).run()
```

`.editor` stands for the element the editor goes in.

## Commands

Each command returns `true` when it ran and `false` when it could not run.

### toggleHeaderRow()

Turns the first row of the table into header cells, or back into ordinary cells.

```ts
editor.commands.toggleHeaderRow()
```

Takes no arguments. Returns `false` outside a table.

### toggleHeaderColumn()

Turns the first column of the table into header cells, or back into ordinary cells.

```ts
editor.commands.toggleHeaderColumn()
```

Takes no arguments. Returns `false` outside a table.

### toggleHeaderCell()

Turns the selected cells into header cells, or turns the header cells among them back into ordinary cells.

```ts
editor.commands.toggleHeaderCell()
```

Takes no arguments. Returns `false` outside a table.
