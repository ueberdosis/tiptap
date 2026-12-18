import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import CodeBlock from '@tiptap/extension-code-block'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { GapCursor } from '@tiptap/pm/gapcursor'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { NodeSelection } from '@tiptap/pm/state'
import { CellSelection } from '@tiptap/pm/tables'
import type { Mapping } from '@tiptap/pm/transform'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<p>before</p><table><tbody>' +
  '<tr><td><p>a</p></td><td><p>b</p></td><td><p>c</p></td></tr>' +
  '<tr><td><p>d</p></td><td><p>e</p></td><td><p>f</p></td></tr>' +
  '<tr><td><p>g</p></td><td><p>h</p></td><td><p>i</p></td></tr>' +
  '</tbody></table>'

const createEditor = () =>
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

// The text of every cell, row by row.
const grid = (editor: Editor) => {
  const rows: string[] = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableRow') {
      rows.push(
        Array.from({ length: node.childCount }, (_, index) => node.child(index).textContent).join(
          '',
        ),
      )
    }
  })

  return rows
}

const selectedText = (editor: Editor) => {
  const { selection } = editor.state
  const texts: string[] = []

  if (selection instanceof CellSelection) {
    selection.forEachCell(cell => texts.push(cell.textContent))
  }

  return texts.join('')
}

// Inside the cell with the text `a`.
const IN_TABLE = 12
// The position of the table itself, right after the paragraph "before".
const TABLE_POS = 8

describe('moving and selecting rows and columns', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('moves a row and selects it', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.moveRow({ from: 0, to: 2 })).toBe(true)
    expect(grid(editor)).toEqual(['def', 'ghi', 'abc'])
    expect(selectedText(editor)).toBe('abc')
  })

  it('moves a column without selecting it', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.moveColumn({ from: 2, to: 0, select: false })).toBe(true)
    expect(grid(editor)).toEqual(['cab', 'fde', 'igh'])
    expect(editor.state.selection).not.toBeInstanceOf(CellSelection)
  })

  it('collapses a text selection across rows when a moved row lands between its ends', () => {
    editor = createEditor()
    // From `a` to after `e`.
    editor.commands.setTextSelection({ from: IN_TABLE, to: 35 })

    expect(editor.commands.moveRow({ from: 1, to: 2, select: false })).toBe(true)
    expect(grid(editor)).toEqual(['abc', 'ghi', 'def'])
    expect(editor.state.selection.empty).toBe(true)
    expect(editor.state.selection.$head.parent.textContent).toBe('e')
  })

  it('collapses a text selection across columns when a moved column lands inside it', () => {
    editor = createEditor()
    // From `a` to after `c`.
    editor.commands.setTextSelection({ from: IN_TABLE, to: 23 })

    expect(editor.commands.moveColumn({ from: 1, to: 2, select: false })).toBe(true)
    expect(grid(editor)).toEqual(['acb', 'dfe', 'gih'])
    expect(editor.state.selection.empty).toBe(true)
    expect(editor.state.selection.$head.parent.textContent).toBe('c')
  })

  it('keeps a text selection across rows when the rows between its ends stay', () => {
    editor = createEditor()
    editor.commands.setTextSelection({ from: IN_TABLE, to: 35 })

    expect(editor.commands.moveRow({ from: 2, to: 0, select: false })).toBe(true)
    expect(editor.state.selection.$anchor.parent.textContent).toBe('a')
    expect(editor.state.selection.$head.parent.textContent).toBe('e')
  })

  it('moves a row in the table at a given position', () => {
    editor = createEditor()
    editor.commands.setTextSelection(1)

    expect(editor.commands.moveRow({ from: 2, to: 0, pos: IN_TABLE })).toBe(true)
    expect(grid(editor)).toEqual(['ghi', 'abc', 'def'])
  })

  it('selects a row and a column', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.selectRow({ index: 1 })).toBe(true)
    expect(selectedText(editor)).toBe('def')

    expect(editor.commands.selectColumn({ index: 2 })).toBe(true)
    expect(selectedText(editor)).toBe('cfi')
  })

  it('selects in the table at a given position', () => {
    editor = createEditor()
    editor.commands.setTextSelection(1)

    expect(editor.commands.selectColumn({ index: 0, pos: IN_TABLE })).toBe(true)
    expect(selectedText(editor)).toBe('adg')
  })

  it('selects merged cells that cross a row or column whole, with the lines they span', () => {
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
      content:
        '<table><tbody>' +
        '<tr><td><p>a</p></td><td rowspan="2"><p>b</p></td><td><p>c</p></td></tr>' +
        '<tr><td><p>d</p></td><td><p>f</p></td></tr>' +
        '<tr><td><p>g</p></td><td colspan="2"><p>h</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.selectRow({ index: 1 })).toBe(true)
    expect(selectedText(editor)).toBe('abcdf')

    expect(editor.commands.selectColumn({ index: 2 })).toBe(true)
    expect(selectedText(editor)).toBe('bcfh')

    expect(editor.commands.selectRow({ index: 2 })).toBe(true)
    expect(selectedText(editor)).toBe('gh')
  })

  it('selects a merged cell that crosses a column from the side, with the columns it spans', () => {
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
      content:
        '<table><tbody>' +
        '<tr><td><p>a</p></td><td><p>b</p></td><td><p>c</p></td></tr>' +
        '<tr><td colspan="2"><p>d</p></td><td><p>f</p></td></tr>' +
        '<tr><td><p>g</p></td><td><p>h</p></td><td><p>i</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.selectColumn({ index: 1 })).toBe(true)
    expect(selectedText(editor)).toBe('abdgh')
  })

  it('refuses an index outside the table or a position outside a table', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().selectRow({ index: 3 })).toBe(false)
    expect(editor.can().selectColumn({ index: -1 })).toBe(false)
    expect(editor.can().selectRow({ index: 0, pos: 1 })).toBe(false)
    expect(editor.can().selectRow({ index: 0 })).toBe(true)
  })

  it('refuses to select a row or column in a table whose rows have no cells', () => {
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
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
          { type: 'table', content: [{ type: 'tableRow' }, { type: 'tableRow' }] },
        ],
      },
    })

    expect(editor.can().selectRow({ index: 0, pos: TABLE_POS })).toBe(false)
    expect(editor.commands.selectRow({ index: 0, pos: TABLE_POS })).toBe(false)
    expect(editor.can().selectColumn({ index: 0, pos: TABLE_POS })).toBe(false)
    expect(editor.commands.selectColumn({ index: 0, pos: TABLE_POS })).toBe(false)
  })

  it('refuses to select in a table with a row of cells and a row without cells', () => {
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
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
          {
            type: 'table',
            content: [
              {
                type: 'tableRow',
                content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }],
              },
              { type: 'tableRow' },
            ],
          },
        ],
      },
    })

    expect(editor.can().selectRow({ index: 1, pos: TABLE_POS })).toBe(false)
    expect(editor.commands.selectRow({ index: 1, pos: TABLE_POS })).toBe(false)
    expect(editor.can().selectColumn({ index: 0, pos: TABLE_POS })).toBe(false)
    expect(editor.commands.selectColumn({ index: 0, pos: TABLE_POS })).toBe(false)
  })

  it('refuses a position outside the document', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    const outside = editor.state.doc.content.size + 10

    expect(editor.can().moveRow({ from: 0, to: 1, pos: outside })).toBe(false)
    expect(editor.commands.moveColumn({ from: 0, to: 1, pos: -1 })).toBe(false)
    expect(editor.can().selectRow({ index: 0, pos: outside })).toBe(false)
    expect(editor.commands.selectColumn({ index: 0, pos: -1 })).toBe(false)
    expect(grid(editor)).toEqual(['abc', 'def', 'ghi'])
  })

  it('moves a row in a chain after another command', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    editor
      .chain()
      .insertContentAt(0, '<p>x</p>', { updateSelection: false })
      .moveRow({ from: 0, to: 1 })
      .run()

    expect(grid(editor)).toEqual(['def', 'abc', 'ghi'])
  })

  it('refuses a move from or to an index outside the table', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().moveRow({ from: 0, to: 3 })).toBe(false)
    expect(editor.can().moveColumn({ from: -1, to: 0 })).toBe(false)
    expect(editor.commands.moveRow({ from: 5, to: 0 })).toBe(false)
    expect(grid(editor)).toEqual(['abc', 'def', 'ghi'])
  })

  it("accepts the table's own position, as a node view's getPos() gives it", () => {
    editor = createEditor()
    editor.commands.setTextSelection(1)

    expect(editor.commands.moveRow({ from: 0, to: 1, pos: TABLE_POS })).toBe(true)
    expect(grid(editor)).toEqual(['def', 'abc', 'ghi'])
    expect(editor.commands.selectColumn({ index: 1, pos: TABLE_POS })).toBe(true)
    expect(selectedText(editor)).toBe('ebh')
  })

  it('selects a moved column where it landed next to merged cells', () => {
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
      content:
        '<table><tbody>' +
        '<tr><td><p>a</p></td><td colspan="2"><p>bc</p></td></tr>' +
        '<tr><td><p>d</p></td><td><p>e</p></td><td><p>f</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.moveColumn({ from: 0, to: 1 })).toBe(true)
    expect(grid(editor)).toEqual(['bca', 'efd'])
    expect(selectedText(editor)).toBe('ad')
  })

  it.each([
    [
      'moveColumn',
      (editor: Editor) => editor.commands.moveColumn({ from: 1, to: 0, select: false }),
    ],
    ['moveRow', (editor: Editor) => editor.commands.moveRow({ from: 1, to: 0, select: false })],
  ])('keeps a text cursor in its cell after %s without selecting', (_, move) => {
    editor = createEditor()

    // Inside the cell with the text `e`, in the middle row and column.
    let cursor = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'e') {
        cursor = pos + 1
      }
    })
    editor.commands.setTextSelection(cursor)

    expect(move(editor)).toBe(true)
    expect(editor.state.selection.$head.parent.textContent).toBe('e')
    expect(editor.state.selection.$head.parentOffset).toBe(1)
  })

  it('keeps a text cursor in its cell after moving a row next to merged cells', () => {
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
      content:
        '<table><tbody>' +
        '<tr><th><p>Name</p></th><th colspan="2"><p>Dates</p></th></tr>' +
        '<tr><td><p>Ana</p></td><td><p>a1</p></td><td><p>a2</p></td></tr>' +
        '<tr><td><p>Jonas</p></td><td><p>j1</p></td><td><p>j2</p></td></tr>' +
        '<tr><td><p>Kim</p></td><td><p>y1</p></td><td><p>y2</p></td></tr>' +
        '</tbody></table>',
    })

    let cursor = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'j1') {
        cursor = pos + 1
      }
    })
    editor.commands.setTextSelection(cursor)

    expect(editor.chain().focus().moveRow({ from: 2, to: 3, select: false }).run()).toBe(true)
    expect(editor.state.selection.$head.parent.textContent).toBe('j1')

    // The same row moves again, now from its new place.
    expect(editor.commands.moveRow({ from: 3, to: 1, select: false })).toBe(true)
    expect(grid(editor)).toEqual(['NameDates', 'Jonasj1j2', 'Anaa1a2', 'Kimy1y2'])
    expect(editor.state.selection.$head.parent.textContent).toBe('j1')
  })

  it('keeps a cell selection and a node selection in a nested table without selecting', () => {
    const cell = (text: string) => `<td><p>${text}</p></td>`
    const nested = `<table><tbody><tr>${cell('n1')}${cell('n2')}</tr></tbody></table>`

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
      content:
        `<table><tbody><tr>${cell('a')}${cell('b')}</tr>` +
        `<tr><td><p>x</p>${nested}</td>${cell('y')}</tr></tbody></table>`,
    })

    const cellPos = (text: string) => {
      let found = -1

      editor!.state.doc.descendants((node, pos) => {
        if (node.type.name === 'tableCell' && node.textContent === text) {
          found = pos
        }
      })

      return found
    }

    editor.commands.setCellSelection({ anchorCell: cellPos('n1'), headCell: cellPos('n2') })

    // The selection is in the nested table, so the outer one is reached by its position.
    expect(editor.commands.moveRow({ from: 1, to: 0, select: false, pos: 0 })).toBe(true)
    expect(selectedText(editor)).toBe('n1n2')

    const outerRows = () => {
      const rows: string[] = []

      editor!.state.doc.child(0).forEach(row => rows.push(row.textContent))

      return rows
    }

    expect(outerRows()).toEqual(['xn1n2y', 'ab'])

    editor.commands.setNodeSelection(cellPos('n1') + 1)

    expect(editor.commands.moveRow({ from: 0, to: 1, select: false, pos: 0 })).toBe(true)
    expect(outerRows()).toEqual(['ab', 'xn1n2y'])

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect((editor.state.selection as NodeSelection).node.textContent).toBe('n1')
  })

  it('keeps a node selection of the table without selecting', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ allowTableNodeSelection: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content,
    })

    editor.commands.setNodeSelection(TABLE_POS)

    expect(editor.commands.moveRow({ from: 0, to: 2, select: false })).toBe(true)
    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect(editor.state.selection.from).toBe(TABLE_POS)
  })

  describe('keeps a node selection on its node in rows of different length', () => {
    // The second row is longer than the others, so its old position is inside another row
    // after it moves.
    const rowsOfDifferentLength =
      '<table><tbody>' +
      '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
      '<tr><td><p>a longer row</p></td><td><p>y</p></td></tr>' +
      '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
      '</tbody></table>'

    const posOf = (type: string, text: string) => {
      let found = -1

      editor!.state.doc.descendants((node, pos) => {
        if (found === -1 && node.type.name === type && node.textContent === text) {
          found = pos
        }
      })

      return found
    }

    // Once the chain is dispatched, the table plugin turns a selected row or cell into a cell
    // selection of its cells, so the test reads the selected text either way.
    const selected = () => {
      const { selection } = editor!.state

      return selection instanceof NodeSelection ? selection.node.textContent : selectedText(editor!)
    }

    it.each([
      [
        'a row moved up',
        'tableRow',
        'a longer rowy',
        'moveRow',
        { from: 1, to: 0 },
        'a longer rowy',
      ],
      [
        'a row moved down',
        'tableRow',
        'a longer rowy',
        'moveRow',
        { from: 1, to: 2 },
        'a longer rowy',
      ],
      [
        'a row in a moved column',
        'tableRow',
        'a longer rowy',
        'moveColumn',
        { from: 1, to: 0 },
        'ya longer row',
      ],
      ['a cell', 'tableCell', 'a longer row', 'moveRow', { from: 1, to: 0 }, 'a longer row'],
      [
        'a cell in a moved column',
        'tableCell',
        'a longer row',
        'moveColumn',
        { from: 0, to: 1 },
        'a longer row',
      ],
      [
        'a node in a cell',
        'paragraph',
        'a longer row',
        'moveRow',
        { from: 1, to: 2 },
        'a longer row',
      ],
    ] as const)('%s', (_, type, text, command, move, after) => {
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
        content: rowsOfDifferentLength,
      })

      expect(
        editor
          .chain()
          .setNodeSelection(posOf(type, text))
          [command]({ ...move, select: false })
          .run(),
      ).toBe(true)
      expect(selected()).toBe(after)
    })
  })

  it('finds no table for a selection of the whole document or a gap cursor before a table', () => {
    // The table first, so both selections start right before it.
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
      content: `${content.replace('<p>before</p>', '')}<p>after</p>`,
    })

    editor.commands.selectAll()

    expect(editor.can().moveRow({ from: 0, to: 2 })).toBe(false)
    expect(editor.can().selectRow({ index: 0 })).toBe(false)

    const { state } = editor

    editor.view.dispatch(state.tr.setSelection(new GapCursor(state.doc.resolve(0))))

    expect(editor.state.selection).toBeInstanceOf(GapCursor)
    expect(editor.can().moveRow({ from: 0, to: 2 })).toBe(false)
    expect(grid(editor)).toEqual(['abc', 'def', 'ghi'])
  })

  it('keeps a cell selection on its cells without selecting', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.selectColumn({ index: 1 })

    expect(editor.commands.moveColumn({ from: 1, to: 0, select: false })).toBe(true)
    expect(grid(editor)).toEqual(['bac', 'edf', 'hgi'])
    expect(selectedText(editor)).toBe('beh')
  })
  it('leaves header cells in place and moves their content', () => {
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
      content:
        '<table><tbody>' +
        '<tr><th><p>a</p></th><th><p>b</p></th></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
        '<tr><td><p>e</p></td><td><p>f</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.moveRow({ from: 0, to: 2 })).toBe(true)

    const types: string[][] = []

    editor.state.doc.firstChild!.forEach(row => {
      const cells: string[] = []

      row.forEach(cell => cells.push(`${cell.type.name}:${cell.textContent}`))
      types.push(cells)
    })

    expect(types).toEqual([
      ['tableHeader:c', 'tableHeader:d'],
      ['tableCell:e', 'tableCell:f'],
      ['tableCell:a', 'tableCell:b'],
    ])
  })

  it('moves the rows of a merged cell up as one block and selects them', () => {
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
      content:
        '<table><tbody>' +
        '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
        '<tr><td rowspan="2"><p>e</p></td><td><p>f</p></td></tr>' +
        '<tr><td><p>h</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.moveRow({ from: 3, to: 0 })).toBe(true)
    expect(grid(editor)).toEqual(['ef', 'h', 'ab', 'cd'])
    expect(selectedText(editor)).toBe('efh')
  })

  it('moves a row that merged cells cover completely together with their rows', () => {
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
      content:
        '<table><tbody>' +
        '<tr><td rowspan="2"><p>a</p></td><td rowspan="2"><p>b</p></td></tr>' +
        '<tr></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
        '<tr><td><p>e</p></td><td><p>f</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.moveRow({ from: 0, to: 3 })).toBe(true)
    expect(grid(editor)).toEqual(['cd', 'ef', 'ab', ''])
    expect(selectedText(editor)).toBe('ab')

    expect(editor.commands.moveRow({ from: 0, to: 2 })).toBe(true)
    expect(grid(editor)).toEqual(['ef', 'ab', '', 'cd'])
    expect(editor.commands.moveRow({ from: 2, to: 1 })).toBe(false)
  })

  it('moves a column that merged cells cover completely together with their columns', () => {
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
      content:
        '<table><tbody>' +
        '<tr><td colspan="2"><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr><td colspan="2"><p>c</p></td><td><p>d</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.moveColumn({ from: 0, to: 2 })).toBe(true)
    expect(grid(editor)).toEqual(['ba', 'dc'])
    expect(editor.state.doc.firstChild!.firstChild!.lastChild!.attrs.colspan).toBe(2)
  })

  it('moves a group of three merged rows down past a single row and past a merged pair', () => {
    const rows = (...cells: string[]) => cells.map(cell => `<tr>${cell}</tr>`).join('')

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
      content:
        '<table><tbody>' +
        rows(
          '<td rowspan="3"><p>a</p></td><td><p>b</p></td>',
          '<td><p>c</p></td>',
          '<td><p>d</p></td>',
          '<td><p>e</p></td><td><p>f</p></td>',
          '<td rowspan="2"><p>g</p></td><td><p>h</p></td>',
          '<td><p>i</p></td>',
          '<td><p>j</p></td><td><p>k</p></td>',
        ) +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.moveRow({ from: 0, to: 3 })).toBe(true)
    expect(grid(editor)).toEqual(['ef', 'ab', 'c', 'd', 'gh', 'i', 'jk'])

    expect(editor.commands.moveRow({ from: 1, to: 4 })).toBe(true)
    expect(grid(editor)).toEqual(['ef', 'gh', 'i', 'ab', 'c', 'd', 'jk'])
    expect(selectedText(editor)).toBe('abcd')
  })

  it('moves a group of three merged columns right past a single column and past a merged pair', () => {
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
      content:
        '<table><tbody>' +
        '<tr><td colspan="3"><p>a</p></td><td><p>b</p></td><td colspan="2"><p>c</p></td><td><p>d</p></td></tr>' +
        '<tr><td><p>1</p></td><td><p>2</p></td><td><p>3</p></td><td><p>4</p></td><td><p>5</p></td><td><p>6</p></td><td><p>7</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.commands.moveColumn({ from: 0, to: 3 })).toBe(true)
    expect(grid(editor)).toEqual(['bacd', '4123567'])

    expect(editor.commands.moveColumn({ from: 1, to: 4 })).toBe(true)
    expect(grid(editor)).toEqual(['bcad', '4561237'])
  })

  it('refuses a move that puts content into a cell type that does not allow it', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        CodeBlock,
        Table,
        TableRow,
        TableCell,
        TableHeader.extend({ content: 'paragraph+' }),
      ],
      content:
        '<table><tbody>' +
        '<tr><th><p>a</p></th><th><p>b</p></th></tr>' +
        '<tr><td><pre><code>c</code></pre></td><td><p>d</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.can().moveRow({ from: 1, to: 0 })).toBe(false)
    expect(editor.commands.moveRow({ from: 1, to: 0 })).toBe(false)
    expect(grid(editor)).toEqual(['ab', 'cd'])
    expect(editor.can().moveColumn({ from: 1, to: 0 })).toBe(true)
  })

  it('refuses a column move that puts a code block into a header column', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        CodeBlock,
        Table,
        TableRow,
        TableCell,
        TableHeader.extend({ content: 'paragraph+' }),
      ],
      content:
        '<table><tbody>' +
        '<tr><th><p>a</p></th><td><pre><code>b</code></pre></td></tr>' +
        '<tr><th><p>c</p></th><td><p>d</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.can().moveColumn({ from: 1, to: 0 })).toBe(false)
    expect(editor.commands.moveColumn({ from: 1, to: 0 })).toBe(false)
    expect(grid(editor)).toEqual(['ab', 'cd'])
  })

  it('refuses a column move that breaks the cell order the row schema requires', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow.extend({ content: 'tableHeader tableCell*' }),
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody>' +
        '<tr><th colspan="2"><p>a</p></th><td><p>b</p></td><td><p>c</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.can().moveColumn({ from: 0, to: 3 })).toBe(false)
    expect(editor.commands.moveColumn({ from: 0, to: 3 })).toBe(false)
    expect(grid(editor)).toEqual(['abc'])
  })

  it('moves a body row into a header row whose schema forbids mixed cell types', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow.extend({ content: '(tableHeader+ | tableCell+)' }),
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody>' +
        '<tr><th><p>a</p></th><th><p>b</p></th></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.can().moveRow({ from: 1, to: 0 })).toBe(true)
    expect(editor.commands.moveRow({ from: 1, to: 0 })).toBe(true)
    expect(grid(editor)).toEqual(['cd', 'ab'])

    const table = editor.state.doc.firstChild!

    expect(table.child(0).child(1).type.name).toBe('tableHeader')
    expect(table.child(1).child(0).type.name).toBe('tableCell')
    expect(selectedText(editor)).toBe('cd')
  })

  it('moves a column past a header cell that the row schema requires first', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow.extend({ content: 'tableHeader tableCell*' }),
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody>' +
        '<tr><th><p>a</p></th><td><p>b</p></td></tr>' +
        '<tr><th><p>c</p></th><td><p>d</p></td></tr>' +
        '</tbody></table>',
    })
    editor.commands.setTextSelection(3)

    expect(editor.can().moveColumn({ from: 1, to: 0 })).toBe(true)
    expect(editor.commands.moveColumn({ from: 1, to: 0 })).toBe(true)
    expect(grid(editor)).toEqual(['ba', 'dc'])

    const row = editor.state.doc.firstChild!.firstChild!

    expect([row.child(0).type.name, row.child(1).type.name]).toEqual(['tableHeader', 'tableCell'])
    expect(selectedText(editor)).toBe('bd')
  })

  it('reads pos in the document as it is at that step of a chain', () => {
    editor = createEditor()
    editor.commands.setTextSelection(1)

    const inserted = '<p>x</p>'
    const insertedSize = 3

    // The table moved down by the inserted paragraph, so its old position is in the text above.
    expect(
      editor
        .chain()
        .insertContentAt(0, inserted, { updateSelection: false })
        .moveRow({ from: 0, to: 1, pos: TABLE_POS })
        .run(),
    ).toBe(false)
    expect(grid(editor)).toEqual(['abc', 'def', 'ghi'])

    editor.destroy()
    editor = createEditor()
    editor.commands.setTextSelection(1)

    expect(
      editor
        .chain()
        .insertContentAt(0, inserted, { updateSelection: false })
        .moveRow({ from: 0, to: 1, pos: TABLE_POS + insertedSize })
        .run(),
    ).toBe(true)
    expect(grid(editor)).toEqual(['def', 'abc', 'ghi'])
  })
})

describe('moving rows and columns with their attributes', () => {
  // A row attribute, such as a height, belongs to the row and moves with it.
  const MarkedRow = TableRow.extend({
    addAttributes() {
      return { ...this.parent?.(), marker: { default: null } }
    },
  })

  const row = (marker: string | null, ...texts: string[]) => ({
    type: 'tableRow',
    attrs: { marker },
    content: texts.map((text, column) => ({
      type: 'tableCell',
      attrs: { colwidth: [column === 0 ? 100 : 300] },
      content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    })),
  })

  const createMarkedEditor = () =>
    new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        MarkedRow,
        TableCell,
        TableHeader,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'table',
            content: [row('tall', 'ab', 'x'), row(null, 'cd', 'yy'), row(null, 'ef', 'zzz')],
          },
        ],
      },
    })

  const rows = (editor: Editor) => {
    const found: Array<{ text: string; marker: unknown; widths: unknown[] }> = []

    editor.state.doc.firstChild!.forEach(tableRow => {
      const widths: unknown[] = []

      tableRow.forEach(cell => widths.push(cell.attrs.colwidth))
      found.push({ text: tableRow.textContent, marker: tableRow.attrs.marker, widths })
    })

    return found
  }

  it('keeps a row its own attributes when it moves', () => {
    const editor = createMarkedEditor()

    editor.commands.setTextSelection(3)
    editor.commands.moveRow({ from: 0, to: 2 })

    expect(rows(editor).map(({ text, marker }) => [text, marker])).toEqual([
      ['cdyy', null],
      ['efzzz', null],
      ['abx', 'tall'],
    ])
    editor.destroy()
  })

  it('moves the widths of a column with the column', () => {
    const editor = createMarkedEditor()

    editor.commands.setTextSelection(3)
    editor.commands.moveColumn({ from: 0, to: 1 })

    expect(rows(editor).map(({ widths }) => widths)).toEqual([
      [[300], [100]],
      [[300], [100]],
      [[300], [100]],
    ])
    editor.destroy()
  })
})

describe('moving rows and columns of a table with a nested table', () => {
  // The first cell of the outer table holds a table of its own.
  const nestedContent =
    '<p>before</p><table><tbody>' +
    '<tr><td><table><tbody><tr><td><p>n1</p></td><td><p>n2</p></td></tr></tbody></table></td><td><p>b</p></td></tr>' +
    '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
    '</tbody></table>'

  const createNestedEditor = () =>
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
      content: nestedContent,
    })

  // The text of every row of the outer table.
  const outerRows = (editor: Editor) => {
    const rows: string[] = []

    editor.state.doc.child(1).forEach(row => rows.push(row.textContent))

    return rows
  }

  const textPos = (editor: Editor, text: string) => {
    let found = -1

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === text) {
        found = pos + 1
      }
    })

    return found
  }

  it('moves a row of the outer table at its position', () => {
    const editor = createNestedEditor()
    const tablePos = editor.state.doc.child(0).nodeSize

    editor.commands.setTextSelection(1)

    expect(editor.commands.moveRow({ from: 0, to: 1, pos: tablePos })).toBe(true)
    expect(outerRows(editor)).toEqual(['cd', 'n1n2b'])
    editor.destroy()
  })

  it('keeps a text cursor in a nested table when its outer row moves', () => {
    const editor = createNestedEditor()
    const tablePos = editor.state.doc.child(0).nodeSize

    editor.commands.setTextSelection(textPos(editor, 'n2'))

    expect(editor.commands.moveRow({ from: 0, to: 1, pos: tablePos, select: false })).toBe(true)
    expect(outerRows(editor)).toEqual(['cd', 'n1n2b'])
    expect(editor.state.selection.$head.parent.textContent).toBe('n2')
    expect(editor.state.selection.$head.parentOffset).toBe(1)
    editor.destroy()
  })

  // A cell selection starts inside its head cell, which here starts with the nested table.
  const selectFirstOuterRow = (editor: Editor) => {
    const tablePos = editor.state.doc.child(0).nodeSize
    const firstCellPos = tablePos + 2
    const secondCellPos = firstCellPos + editor.state.doc.child(1).child(0).child(0).nodeSize

    editor.view.dispatch(
      editor.state.tr.setSelection(
        CellSelection.create(editor.state.doc, secondCellPos, firstCellPos),
      ),
    )
  }

  it('moves a row of the outer table when its cells are selected', () => {
    const editor = createNestedEditor()

    selectFirstOuterRow(editor)

    expect(editor.commands.moveRow({ from: 0, to: 1 })).toBe(true)
    expect(outerRows(editor)).toEqual(['cd', 'n1n2b'])
    editor.destroy()
  })

  it('selects a row and a column of the outer table when its cells are selected', () => {
    const editor = createNestedEditor()

    selectFirstOuterRow(editor)

    expect(editor.commands.selectRow({ index: 1 })).toBe(true)
    expect(selectedText(editor)).toBe('cd')

    selectFirstOuterRow(editor)

    expect(editor.commands.selectColumn({ index: 1 })).toBe(true)
    expect(selectedText(editor)).toBe('bd')
    editor.destroy()
  })
})

describe('moving rows and columns in place', () => {
  // In a collaborative editor, an edit in a row or cell that keeps its node survives the move.
  const rowsOf = (editor: Editor) => {
    const rows: ProseMirrorNode[] = []

    editor.state.doc.child(1).forEach(row => rows.push(row))

    return rows
  }

  const cellsOf = (editor: Editor) => rowsOf(editor).map(row => row.content.content)

  // The steps of the next transaction, mapped from its old document to its new one.
  const nextMapping = (editor: Editor) => {
    const found: { mapping?: Mapping } = {}

    editor.on('transaction', ({ transaction }) => {
      found.mapping ??= transaction.mapping
    })

    return found
  }

  it('keeps the nodes of the rows that do not move', () => {
    const editor = createEditor()
    const [first, second, third] = rowsOf(editor)

    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.moveRow({ from: 0, to: 2 })

    expect(grid(editor)).toEqual(['def', 'ghi', 'abc'])
    expect(rowsOf(editor)[0]).toBe(second)
    expect(rowsOf(editor)[1]).toBe(third)
    expect(rowsOf(editor)[2]).toEqual(first)
    editor.destroy()
  })

  it('keeps the nodes of the cells in columns that do not move', () => {
    const editor = createEditor()
    const before = cellsOf(editor)

    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.moveColumn({ from: 2, to: 1 })

    expect(grid(editor)).toEqual(['acb', 'dfe', 'gih'])
    cellsOf(editor).forEach((cells, row) => {
      expect(cells[0]).toBe(before[row][0])
      expect(cells[2]).toBe(before[row][1])
    })
    editor.destroy()
  })

  it('maps a position in a row that does not move to the same text', () => {
    const editor = createEditor()
    // Inside the cell with the text `e`, in the row that the moved row passes.
    const inE = IN_TABLE + rowsOf(editor)[0].nodeSize + 5

    expect(editor.state.doc.textBetween(inE, inE + 1)).toBe('e')

    editor.commands.setTextSelection(IN_TABLE)

    const found = nextMapping(editor)

    editor.commands.moveRow({ from: 0, to: 1 })

    const result = found.mapping!.mapResult(inE)

    expect(result.deleted).toBe(false)
    expect(editor.state.doc.textBetween(result.pos, result.pos + 1)).toBe('e')
    editor.destroy()
  })

  it('changes only the cell type of a row that moves out of the header row', () => {
    const editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content:
        '<p>before</p><table><tbody>' +
        '<tr><th><p>a</p></th><th><p>b</p></th></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
        '<tr><td><p>e</p></td><td><p>f</p></td></tr>' +
        '</tbody></table>',
    })
    const third = rowsOf(editor)[2]

    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.moveRow({ from: 1, to: 0 })

    expect(grid(editor)).toEqual(['cd', 'ab', 'ef'])
    expect(rowsOf(editor).map(row => row.firstChild!.type.name)).toEqual([
      'tableHeader',
      'tableCell',
      'tableCell',
    ])
    expect(rowsOf(editor)[2]).toBe(third)
    editor.destroy()
  })
})

describe('moving rows and columns of a broken table', () => {
  it('refuses a move in a table whose rows cover different numbers of columns', () => {
    const editor = new Editor({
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
        content: [
          {
            type: 'table',
            content: [2, 2, 1].map(cells => ({
              type: 'tableRow',
              content: Array.from({ length: cells }, () => ({
                type: 'tableCell',
                content: [{ type: 'paragraph' }],
              })),
            })),
          },
        ],
      },
    })

    editor.commands.setTextSelection(3)

    expect(editor.can().moveRow({ from: 0, to: 1 })).toBe(false)
    expect(editor.can().moveColumn({ from: 0, to: 1 })).toBe(false)
    editor.destroy()
  })

  it('moves a row in a table whose column widths do not match its cells', () => {
    const editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody>' +
        '<tr><td colspan="2" colwidth="100"><p>a</p></td></tr>' +
        '<tr><td><p>b</p></td><td><p>c</p></td></tr>' +
        '</tbody></table>',
    })

    editor.commands.setTextSelection(4)

    expect(editor.commands.moveRow({ from: 0, to: 1 })).toBe(true)
    expect(grid(editor)).toEqual(['bc', 'a'])
    editor.destroy()
  })

  it('refuses a move in a table whose rows have no cells', () => {
    const editor = new Editor({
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
        content: [
          { type: 'paragraph' },
          { type: 'table', content: [{ type: 'tableRow' }, { type: 'tableRow' }] },
        ],
      },
    })

    expect(editor.can().moveRow({ from: 0, to: 1, pos: 2 })).toBe(false)
    expect(editor.commands.moveRow({ from: 0, to: 1, pos: 2 })).toBe(false)
    editor.destroy()
  })
})

describe('moving rows of a table with a fixed row count', () => {
  it('moves the rows in one replacement and keeps one table', () => {
    const editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.extend({ content: 'tableRow tableRow' }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: '<table><tbody><tr><td><p>a</p></td></tr><tr><td><p>b</p></td></tr></tbody></table>',
    })

    editor.commands.setTextSelection(3)

    expect(editor.commands.moveRow({ from: 0, to: 1 })).toBe(true)
    expect(editor.state.doc.childCount).toBe(1)
    expect(grid(editor)).toEqual(['b', 'a'])
    editor.destroy()
  })

  it('keeps the cursor on its text when the rows move in one replacement', () => {
    const editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.extend({ content: 'tableRow tableRow' }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody><tr><td><p>ab</p></td></tr><tr><td><p>cd</p></td></tr></tbody></table>',
    })

    // Between "a" and "b".
    editor.commands.setTextSelection(5)

    expect(editor.commands.moveRow({ from: 0, to: 1, select: false })).toBe(true)
    expect(grid(editor)).toEqual(['cd', 'ab'])

    const { $from } = editor.state.selection

    expect($from.parent.textContent).toBe('ab')
    expect($from.parentOffset).toBe(1)
    editor.destroy()
  })
})

describe('moving rows of a table whose schema fixes the order of row types', () => {
  it('refuses a move that breaks the order instead of throwing', () => {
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
            content: ['s', 'a', 'b'].map((text, index) => ({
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

    editor.commands.setTextSelection(3)

    expect(editor.can().moveRow({ from: 0, to: 1 })).toBe(false)
    expect(editor.commands.moveRow({ from: 0, to: 1 })).toBe(false)
    expect(editor.can().moveRow({ from: 1, to: 2 })).toBe(true)
    expect(editor.state.doc.firstChild?.textContent).toBe('sab')
    editor.destroy()
  })
})
