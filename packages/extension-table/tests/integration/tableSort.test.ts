import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import Bold from '@tiptap/extension-bold'
import Image from '@tiptap/extension-image'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import type { Node as PMNode, ResolvedPos } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { AllSelection, NodeSelection, Selection, TextSelection } from '@tiptap/pm/state'
import { CellSelection } from '@tiptap/pm/tables'
import type { Mappable } from '@tiptap/pm/transform'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const row = (...cells: string[]) =>
  `<tr>${cells.map(cell => `<td><p>${cell}</p></td>`).join('')}</tr>`
const header = (...cells: string[]) =>
  `<tr>${cells.map(cell => `<th><p>${cell}</p></th>`).join('')}</tr>`
const table = (...rows: string[]) => `<table><tbody>${rows.join('')}</tbody></table>`

const createEditor = (content: string) =>
  new Editor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Table,
      TableRow,
      TableCell,
      TableHeader,
    ],
    content,
  })

// Each row as its cells' text joined by "|".
const grid = (editor: Editor) => {
  const rows: string[] = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableRow') {
      const cells: string[] = []

      node.forEach(cell => cells.push(cell.textContent))
      rows.push(cells.join('|'))
    }
  })

  return rows
}

// The position right before the cell with this text.
const cellPos = (editor: Editor, text: string) => {
  let found = -1

  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === 'tableCell' && node.textContent === text) {
      found = pos
    }
  })

  return found
}

// A position inside the first cell of a table that starts the document.
const IN_TABLE = 4

describe('sortByColumn', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('sorts whole rows by a column and keeps the header row in place', () => {
    editor = createEditor(
      table(header('Name', 'Age'), row('Kim', '40'), row('Alex', '9'), row('lou', '35')),
    )
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    expect(grid(editor)).toEqual(['Name|Age', 'Alex|9', 'Kim|40', 'lou|35'])
  })

  it('sorts numbers by value and in descending order', () => {
    editor = createEditor(
      table(header('Name', 'Age'), row('Kim', '40'), row('Alex', '9'), row('Lou', '135')),
    )
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.sortByColumn({ index: 1, direction: 'desc' })

    expect(grid(editor)).toEqual(['Name|Age', 'Lou|135', 'Kim|40', 'Alex|9'])
  })

  it('sorts empty cells last in both directions', () => {
    editor = createEditor(table(row('b', '1'), row('', '2'), row('a', '3')))
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.sortByColumn({ index: 0 })
    expect(grid(editor)).toEqual(['a|3', 'b|1', '|2'])

    editor.commands.sortByColumn({ index: 0, direction: 'desc' })
    expect(grid(editor)).toEqual(['b|1', 'a|3', '|2'])
  })

  it('keeps the cursor on the text it was on', () => {
    editor = createEditor(table(row('b', '1'), row('a', '2')))
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.sortByColumn({ index: 0 })

    expect(editor.state.selection.$head.parent.textContent).toBe('b')
  })

  it('collapses a text selection to a cursor when rows land between its ends', () => {
    editor = createEditor(table(row('bb'), row('dd'), row('aa'), row('cc')))
    const inside = (text: string) => cellPos(editor!, text) + 3

    editor.commands.setTextSelection({ from: inside('bb'), to: inside('dd') })

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    expect(grid(editor)).toEqual(['aa', 'bb', 'cc', 'dd'])
    expect(editor.state.selection.empty).toBe(true)
    expect(editor.state.selection.head).toBe(inside('dd'))
  })

  it('keeps a text selection across rows that stay next to each other', () => {
    editor = createEditor(table(row('bb', '2'), row('dd', '3'), row('aa', '1'), row('cc', '4')))
    const inside = (text: string) => cellPos(editor!, text) + 3

    editor.commands.setTextSelection({ from: inside('bb'), to: inside('dd') })
    editor.commands.sortByColumn({ index: 1 })

    expect(grid(editor)).toEqual(['aa|1', 'bb|2', 'dd|3', 'cc|4'])
    expect(editor.state.selection.from).toBe(inside('bb'))
    expect(editor.state.selection.to).toBe(inside('dd'))
  })

  it('keeps the stored marks of a cursor outside the table when sorting through pos', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Bold,
        Table,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: `<p>before</p>${table(row('b'), row('a'))}`,
    })
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()

    expect(editor.commands.sortByColumn({ index: 0, pos: 10 })).toBe(true)
    expect(grid(editor)).toEqual(['a', 'b'])
    expect(editor.state.selection.head).toBe(3)

    editor.commands.insertContent('x')

    expect(editor.getHTML()).toContain('<p>be<strong>x</strong>fore</p>')
  })

  it('keeps a cell selection on the same rows and columns', () => {
    editor = createEditor(table(row('c', '1'), row('a', '2'), row('b', '3')))
    // The first column of the first two rows.
    editor.commands.setCellSelection({ anchorCell: 2, headCell: 14 })

    editor.commands.sortByColumn({ index: 0 })

    const texts: string[] = []

    ;(editor.state.selection as CellSelection).forEachCell(cell => texts.push(cell.textContent))

    expect(grid(editor)).toEqual(['a|2', 'b|3', 'c|1'])
    expect(texts).toEqual(['a', 'b'])
  })

  it('keeps the columns of a cell selection whose corner cell spans columns', () => {
    editor = createEditor(
      table(
        '<tr><td><p>c</p></td><td colspan="2"><p>m</p></td></tr>',
        row('b', 'p', 'q'),
        row('a', 'r', 's'),
      ),
    )
    const firstRow = editor.state.doc.firstChild!.child(0)
    const merged = 2 + firstRow.child(0).nodeSize
    const cellB = 1 + firstRow.nodeSize + 1

    // From `m`, which spans the last two columns, to `b`: all columns of the first two rows.
    editor.commands.setCellSelection({ anchorCell: merged, headCell: cellB })
    editor.commands.sortByColumn({ index: 0 })

    const texts: string[] = []

    ;(editor.state.selection as CellSelection).forEachCell(cell => texts.push(cell.textContent))

    expect(grid(editor)).toEqual(['a|r|s', 'b|p|q', 'c|m'])
    expect(texts).toEqual(['a', 'r', 's', 'b', 'p', 'q'])
  })

  it('keeps a selection of another type outside the table', () => {
    // A selection type that only its own extension knows, such as a gap cursor.
    class MarkerSelection extends Selection {
      constructor($pos: ResolvedPos) {
        super($pos, $pos)
      }

      map(doc: PMNode, mapping: Mappable): Selection {
        return new MarkerSelection(doc.resolve(mapping.map(this.anchor)))
      }

      eq(other: Selection): boolean {
        return other instanceof MarkerSelection && other.anchor === this.anchor
      }

      toJSON() {
        return { type: 'marker', anchor: this.anchor }
      }
    }

    editor = createEditor(`<p>before</p>${table(row('b'), row('a'))}`)
    editor.view.dispatch(
      editor.state.tr.setSelection(new MarkerSelection(editor.state.doc.resolve(1))),
    )

    expect(editor.commands.sortByColumn({ index: 0, pos: 10 })).toBe(true)
    expect(grid(editor)).toEqual(['a', 'b'])
    expect(editor.state.selection).toBeInstanceOf(MarkerSelection)
    expect(editor.state.selection.anchor).toBe(1)
  })

  it('keeps a cell selection in another table unchanged', () => {
    editor = createEditor(`${table(row('b'), row('a'))}${table(row('y'), row('x'))}`)
    // The first table ends at 16, so the second one's cells sit at 18 and 25.
    editor.commands.setCellSelection({ anchorCell: 18, headCell: 25 })
    const before = editor.state.selection

    expect(editor.commands.sortByColumn({ index: 0, pos: IN_TABLE })).toBe(true)

    expect(grid(editor)).toEqual(['a', 'b', 'y', 'x'])
    expect(editor.state.selection).toBeInstanceOf(CellSelection)
    expect(editor.state.selection.eq(before)).toBe(true)
  })

  it('keeps a node selection on the node it selected', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Image.configure({ inline: true }),
        Table,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(row('b<img src="b.png">'), row('a<img src="a.png">')),
    })
    // The image after "b" in the first row.
    editor.commands.setNodeSelection(IN_TABLE + 1)

    editor.commands.sortByColumn({ index: 0 })

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect((editor.state.selection as NodeSelection).node.attrs.src).toBe('b.png')
  })

  it('moves the rows themselves, so their attributes and cells stay as they were', () => {
    editor = createEditor(table(row('b', '1'), row('a', '2')))
    editor.commands.setTextSelection(IN_TABLE)
    const [rowB, rowA] = [0, 1].map(index => editor!.state.doc.firstChild!.child(index))

    editor.commands.sortByColumn({ index: 0 })

    expect(editor.state.doc.firstChild!.child(0)).toBe(rowA)
    expect(editor.state.doc.firstChild!.child(1)).toBe(rowB)
  })

  it('sorts around a header row in the middle', () => {
    editor = createEditor(table(row('d'), row('c'), header('H'), row('b'), row('a')))
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.sortByColumn({ index: 0 })

    expect(grid(editor)).toEqual(['a', 'b', 'H', 'c', 'd'])
  })

  it('sorts by a cell that spans columns with its text in each column', () => {
    editor = createEditor(
      table(
        '<tr><td colspan="2"><p>b</p></td></tr>',
        '<tr><td><p>x</p></td><td><p>a</p></td></tr>',
      ),
    )
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.sortByColumn({ index: 1 })

    expect(grid(editor)).toEqual(['x|a', 'b'])
  })

  it('keeps rows with the same text in their order in both directions', () => {
    editor = createEditor(table(row('a', '1'), row('b', '2'), row('a', '3')))
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.sortByColumn({ index: 0 })
    expect(grid(editor)).toEqual(['a|1', 'a|3', 'b|2'])

    editor.commands.sortByColumn({ index: 0, direction: 'desc' })
    expect(grid(editor)).toEqual(['b|2', 'a|1', 'a|3'])
  })

  it('refuses a table with a cell that spans rows, and an order that does not change', () => {
    editor = createEditor(
      table(
        '<tr><td rowspan="2"><p>a</p></td><td><p>2</p></td></tr>',
        '<tr><td><p>1</p></td></tr>',
      ),
    )
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().sortByColumn({ index: 1 })).toBe(false)

    editor.commands.setContent(table(row('a', '1'), row('b', '2')))
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().sortByColumn({ index: 0 })).toBe(false)
    expect(editor.can().sortByColumn({ index: 0, direction: 'desc' })).toBe(true)
    expect(editor.can().sortByColumn({ index: 2 })).toBe(false)
  })

  it('accepts the position of the table itself, as getPos() gives it', () => {
    editor = createEditor(`<p>before</p>${table(row('b'), row('a'))}`)
    editor.commands.setTextSelection(2)

    // The table starts right after the paragraph "before".
    expect(editor.commands.sortByColumn({ index: 0, pos: 8 })).toBe(true)
    expect(grid(editor)).toEqual(['a', 'b'])
  })

  it('reads pos in the document as it is at that step of a chain', () => {
    editor = createEditor(`<p>before</p>${table(row('b'), row('a'))}`)
    editor.commands.setTextSelection(2)

    // The table starts after the paragraph "before", and the inserted paragraph "x" is 3 long.
    const tablePos = 8
    const insertedSize = 3

    // In the document before the insert, the position is in the table. After it, in the text above.
    expect(
      editor
        .chain()
        .insertContentAt(0, '<p>x</p>', { updateSelection: false })
        .sortByColumn({ index: 0, pos: tablePos })
        .run(),
    ).toBe(false)
    expect(grid(editor)).toEqual(['b', 'a'])

    editor.destroy()
    editor = createEditor(`<p>before</p>${table(row('b'), row('a'))}`)
    editor.commands.setTextSelection(2)

    expect(
      editor
        .chain()
        .insertContentAt(0, '<p>x</p>', { updateSelection: false })
        .sortByColumn({ index: 0, pos: tablePos + insertedSize })
        .run(),
    ).toBe(true)
    expect(grid(editor)).toEqual(['a', 'b'])
  })

  it('keeps a cell selection in a table nested in a row of the sorted table', () => {
    const nested = table(row('n1', 'n2'), row('n3', 'n4'))

    editor = createEditor(
      table(`<tr><td><p>b</p></td><td><p>x</p>${nested}</td></tr>`, row('a', 'y')),
    )

    const cellPos = (text: string) => {
      let found = -1

      editor!.state.doc.descendants((node, pos) => {
        if (node.type.name === 'tableCell' && node.textContent === text) {
          found = pos
        }
      })

      return found
    }

    editor.commands.setCellSelection({ anchorCell: cellPos('n1'), headCell: cellPos('n4') })

    expect(editor.commands.sortByColumn({ index: 0, pos: IN_TABLE })).toBe(true)

    const texts: string[] = []

    expect(grid(editor)[0]).toBe('a|y')
    expect(editor.state.selection).toBeInstanceOf(CellSelection)
    ;(editor.state.selection as CellSelection).forEachCell(cell => texts.push(cell.textContent))
    expect(texts).toEqual(['n1', 'n2', 'n3', 'n4'])
  })

  it('leaves the rows that keep their order untouched', () => {
    editor = createEditor(table(row('a'), row('d'), row('b'), row('c'), row('e')))
    editor.commands.setTextSelection(IN_TABLE)
    const before = Array.from({ length: 5 }, (_, index) =>
      editor!.state.doc.firstChild!.child(index),
    )
    let sort: Transaction | undefined

    editor.on('transaction', ({ transaction }) => {
      sort = transaction
    })
    editor.commands.sortByColumn({ index: 0 })

    const after = editor.state.doc.firstChild!

    expect(grid(editor)).toEqual(['a', 'b', 'c', 'd', 'e'])
    // Only `d` moves, so the other rows are the same nodes.
    expect([0, 1, 2, 4].map(index => after.child(index))).toEqual(
      [0, 2, 3, 4].map(index => before[index]),
    )
    expect(sort?.steps).toHaveLength(2)

    // An edit someone made at the same time in the text of `c` maps into `c`, as
    // collaboration rebases it.
    const rowStart = (rows: PMNode[], index: number) =>
      1 + rows.slice(0, index).reduce((size, node) => size + node.nodeSize, 0)
    const inC = rowStart(before, 3) + 3
    const afterRows = Array.from({ length: 5 }, (_, index) => after.child(index))

    expect(sort!.mapping.mapResult(inC).deleted).toBe(false)
    expect(sort!.mapping.map(inC)).toBe(rowStart(afterRows, 2) + 3)
  })

  it('leaves a row that keeps its index untouched, also when the rows around it swap', () => {
    editor = createEditor(table(row('c'), row('b'), row('a')))
    editor.commands.setTextSelection(IN_TABLE)
    const middle = editor.state.doc.firstChild!.child(1)
    // Inside the text of `b`.
    const inB = 1 + editor.state.doc.firstChild!.child(0).nodeSize + 3
    let sort: Transaction | undefined

    editor.on('transaction', ({ transaction }) => {
      sort = transaction
    })
    editor.commands.sortByColumn({ index: 0 })

    expect(grid(editor)).toEqual(['a', 'b', 'c'])
    expect(editor.state.doc.firstChild!.child(1)).toBe(middle)
    expect(sort!.mapping.mapResult(inB).deleted).toBe(false)
  })

  it('refuses a position past the end of the document, also under can()', () => {
    editor = createEditor(table(row('b'), row('a')))

    const pos = editor.state.doc.content.size + 10

    expect(editor.can().sortByColumn({ index: 0, pos })).toBe(false)
    expect(editor.commands.sortByColumn({ index: 0, pos })).toBe(false)
    expect(editor.commands.sortByColumn({ index: 0, pos: -1 })).toBe(false)
  })

  it('sorts the table of a cell selection whose head cell starts with a nested table', () => {
    editor = createEditor(
      table(`<tr><td>${table(row('n'))}</td><td><p>b</p></td></tr>`, row('c', 'a')),
    )

    const firstCellPos = 2
    const secondCellPos = firstCellPos + editor.state.doc.firstChild!.child(0).child(0).nodeSize

    // A cell selection starts inside its head cell, which here starts with the nested table.
    editor.view.dispatch(
      editor.state.tr.setSelection(
        CellSelection.create(editor.state.doc, secondCellPos, firstCellPos),
      ),
    )

    expect(editor.commands.sortByColumn({ index: 1 })).toBe(true)
    expect(grid(editor)).toEqual(['c|a', 'n|b', 'n'])
  })

  it('keeps a selection of the whole document when sorting through pos', () => {
    editor = createEditor(table(row('b'), row('a')))
    editor.commands.selectAll()

    expect(editor.commands.sortByColumn({ index: 0, pos: IN_TABLE })).toBe(true)
    expect(grid(editor)).toEqual(['a', 'b'])
    expect(editor.state.selection).toBeInstanceOf(AllSelection)
  })

  it('puts a cursor in the anchor cell when a short row moves into a selected range', () => {
    const cellPos = (text: string) => {
      let found = -1

      editor!.state.doc.descendants((node, pos) => {
        if (node.type.name === 'tableCell' && node.textContent === text) {
          found = pos
        }
      })

      return found
    }
    const content = table(row('4', 'X'), row('1', 'Y'), row('3', 'Z'), row('2'))

    // The short row lands between the corners of the range.
    editor = createEditor(content)
    editor.commands.setCellSelection({ anchorCell: cellPos('X'), headCell: cellPos('Z') })

    editor.chain().sortByColumn({ index: 0 }).deleteSelection().run()

    expect(grid(editor)).toEqual(['1|Y', '2|', '3|Z', '4|X'])
    expect(editor.state.selection).toBeInstanceOf(TextSelection)
    expect(editor.state.selection.$from.parent.textContent).toBe('X')
    editor.destroy()

    // The short row lands on the anchor corner of the range.
    editor = createEditor(content)
    editor.commands.setCellSelection({ anchorCell: cellPos('Y'), headCell: cellPos('Z') })

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    expect(editor.state.selection.$from.parent.textContent).toBe('Y')
    editor.destroy()

    // The short row lands on the head corner of the range.
    editor = createEditor(content)
    editor.commands.setCellSelection({ anchorCell: cellPos('X'), headCell: cellPos('Y') })

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    expect(editor.state.selection).toBeInstanceOf(TextSelection)
    expect(editor.state.selection.$from.parent.textContent).toBe('X')
  })

  it('keeps a cell selection that already covered a short row before the sort', () => {
    editor = createEditor(table(row('3', 'X'), row('2'), row('1', 'Z')))
    editor.commands.setCellSelection({
      anchorCell: cellPos(editor, 'X'),
      headCell: cellPos(editor, 'Z'),
    })

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    expect(grid(editor)).toEqual(['1|Z', '2|', '3|X'])
    expect(editor.state.selection).toBeInstanceOf(CellSelection)
  })

  it('puts a cursor in the anchor cell when a short row from the range lands on a corner', () => {
    editor = createEditor(table(row('2', 'X'), row('1'), row('3', 'Z')))
    editor.commands.setCellSelection({
      anchorCell: cellPos(editor, 'X'),
      headCell: cellPos(editor, 'Z'),
    })

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    // The short row lands on the anchor corner of the range.
    expect(editor.state.doc.firstChild!.child(0).textContent).toBe('1')
    expect(editor.state.selection).toBeInstanceOf(TextSelection)
    expect(editor.state.selection.$from.parent.textContent).toBe('X')
  })

  it('puts a cursor in the anchor cell when a merged cell moves across the selected columns', () => {
    editor = createEditor(
      table(
        row('b', '1', '2'),
        row('c', '3', '4'),
        '<tr><td><p>a</p></td><td colspan="2"><p>m</p></td></tr>',
      ),
    )

    // The middle column of the first two rows. After the sort, `m` moves into them and spans
    // the last column too.
    editor.commands.setCellSelection({
      anchorCell: cellPos(editor, '1'),
      headCell: cellPos(editor, '3'),
    })
    editor.chain().sortByColumn({ index: 0 }).deleteSelection().run()

    expect(grid(editor)).toEqual(['a|m', 'b|1|2', 'c|3|4'])
    expect(editor.state.selection).toBeInstanceOf(TextSelection)
    expect(editor.state.selection.$from.parent.textContent).toBe('1')
  })

  it('puts a cursor in the anchor cell when a merged cell from the range lands on a corner', () => {
    editor = createEditor(
      table(
        row('b', '1', '2'),
        '<tr><td><p>a</p></td><td colspan="2"><p>m</p></td></tr>',
        row('c', '3', '4'),
      ),
    )

    // The middle column of every row, so `m` is selected before the sort. After it, `m` is
    // the anchor corner, and a cell selection from there would take in `2` and `4`.
    editor.commands.setCellSelection({
      anchorCell: cellPos(editor, '1'),
      headCell: cellPos(editor, '3'),
    })
    editor.chain().sortByColumn({ index: 0 }).deleteSelection().run()

    expect(grid(editor)).toEqual(['a|m', 'b|1|2', 'c|3|4'])
    expect(editor.state.selection).toBeInstanceOf(TextSelection)
    expect(editor.state.selection.$from.parent.textContent).toBe('1')
  })

  it('keeps a cell selection that already reached into a merged cell in the middle row', () => {
    editor = createEditor(
      table(
        row('c', '3', '4'),
        '<tr><td><p>b</p></td><td colspan="2"><p>m</p></td></tr>',
        row('a', '1', '2'),
      ),
    )

    editor.commands.setCellSelection({
      anchorCell: cellPos(editor, '3'),
      headCell: cellPos(editor, '1'),
    })
    editor.commands.sortByColumn({ index: 0 })

    const selected: string[] = []

    expect(grid(editor)).toEqual(['a|1|2', 'b|m', 'c|3|4'])
    expect(editor.state.selection).toBeInstanceOf(CellSelection)
    ;(editor.state.selection as CellSelection).forEachCell(cell => selected.push(cell.textContent))
    expect(selected).toEqual(['1', 'm', '3'])
  })

  it('sorts a row without cells as an empty row', () => {
    const cellRow = (text: string) => ({
      type: 'tableRow',
      content: [
        { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] },
      ],
    })

    // Loaded content is not repaired, so the row stays without cells until the sort.
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: {
        type: 'doc',
        content: [{ type: 'table', content: [cellRow('2'), { type: 'tableRow' }, cellRow('1')] }],
      },
    })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    // The repair after the sort gives the row its cell.
    expect(grid(editor)).toEqual(['1', '2', ''])
  })

  it('sorts a row with no cell in the column as empty', () => {
    // The content is loaded without a repair. The sort itself is a change, so the short
    // row gets its missing cell afterwards.
    editor = createEditor(table(row('b', 'x'), row('a'), row('c', 'y')))
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.sortByColumn({ index: 1, direction: 'desc' })).toBe(true)
    expect(grid(editor)).toEqual(['c|y', 'b|x', 'a|'])
  })

  it('leaves a header row in the middle untouched', () => {
    editor = createEditor(table(row('d'), row('c'), header('H'), row('b'), row('a')))
    editor.commands.setTextSelection(IN_TABLE)
    const before = editor.state.doc.firstChild!
    // Inside the text of the header row.
    const inHeader = 1 + before.child(0).nodeSize + before.child(1).nodeSize + 3
    let sort: Transaction | undefined

    editor.on('transaction', ({ transaction }) => {
      sort = transaction
    })
    editor.commands.sortByColumn({ index: 0 })

    expect(grid(editor)).toEqual(['a', 'b', 'H', 'c', 'd'])
    expect(sort!.mapping.mapResult(inHeader).deleted).toBe(false)
  })
})

describe('sortByColumn with a table schema that fixes the rows', () => {
  it('sorts a table with a fixed row count in one replacement', () => {
    const editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.extend({ content: 'tableRow tableRow tableRow' }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(row('c'), row('b'), row('a')),
    })

    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    expect(editor.state.doc.childCount).toBe(1)
    expect(grid(editor)).toEqual(['a', 'b', 'c'])
    editor.destroy()
  })

  it('does not sort when the new order breaks the order of row types in the table schema', () => {
    const SummaryRow = TableRow.extend({ name: 'summaryRow' })
    const editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.extend({ content: 'summaryRow tableRow+' }),
        TableRow,
        SummaryRow,
        TableCell,
        TableHeader,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'table',
            content: ['z', 'b', 'a'].map((text, index) => ({
              type: index === 0 ? 'summaryRow' : 'tableRow',
              content: [
                {
                  type: 'tableCell',
                  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
                },
              ],
            })),
          },
        ],
      },
    })

    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().sortByColumn({ index: 0 })).toBe(false)
    expect(editor.commands.sortByColumn({ index: 0 })).toBe(false)
    expect(editor.state.doc.firstChild?.textContent).toBe('zba')
    editor.destroy()
  })

  it('sorts in one replacement when a step between would break pairs of rows', () => {
    const editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.extend({ content: '(tableRow tableRow)+' }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(row('c'), row('b'), row('a'), row('d')),
    })

    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.sortByColumn({ index: 0 })).toBe(true)
    expect(grid(editor)).toEqual(['a', 'b', 'c', 'd'])
    editor.destroy()
  })
})
