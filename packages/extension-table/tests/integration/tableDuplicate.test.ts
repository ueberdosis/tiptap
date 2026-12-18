import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { CellSelection } from '@tiptap/pm/tables'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const plain =
  '<table><tbody>' +
  '<tr><th><p>a</p></th><th colwidth="80"><p>b</p></th></tr>' +
  '<tr><td><p>c</p></td><td colwidth="80"><p>d</p></td></tr>' +
  '</tbody></table>'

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

// Each row as its cells' text, with the cell type and spans where they are not 1.
const grid = (editor: Editor) => {
  const rows: string[][] = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableRow') {
      const cells: string[] = []

      node.forEach(cell => {
        const { colspan, rowspan, colwidth } = cell.attrs
        const spans = `${colspan > 1 ? `c${colspan}` : ''}${rowspan > 1 ? `r${rowspan}` : ''}`

        cells.push(
          `${cell.type.name === 'tableHeader' ? 'th' : 'td'}:${cell.textContent}${spans}${colwidth ? `@${colwidth}` : ''}`,
        )
      })
      rows.push(cells)
    }
  })

  return rows
}

const selectedText = (editor: Editor) => {
  const texts: string[] = []

  if (editor.state.selection instanceof CellSelection) {
    editor.state.selection.forEachCell(cell => texts.push(cell.textContent))
  }

  return texts.join('')
}

// Inside the cell with the text `a`.
const IN_TABLE = 4

describe('duplicating rows and columns', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('inserts a copy of a row after it and selects the copy', () => {
    editor = createEditor(plain)
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.duplicateRow({ index: 0 })).toBe(true)
    expect(grid(editor)).toEqual([
      ['th:a', 'th:b@80'],
      ['th:a', 'th:b@80'],
      ['td:c', 'td:d@80'],
    ])
    expect(selectedText(editor)).toBe('ab')
  })

  it('inserts a copy of a column after it, with its widths', () => {
    editor = createEditor(plain)
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.duplicateColumn({ index: 1, select: false })).toBe(true)
    expect(grid(editor)).toEqual([
      ['th:a', 'th:b@80', 'th:b@80'],
      ['td:c', 'td:d@80', 'td:d@80'],
    ])
    expect(editor.state.selection).not.toBeInstanceOf(CellSelection)
  })

  it('copies a cell that spans rows once, in a column', () => {
    editor = createEditor(
      '<table><tbody>' +
        '<tr><td rowspan="2"><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr><td><p>c</p></td></tr>' +
        '</tbody></table>',
    )
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.duplicateColumn({ index: 0 })).toBe(true)
    expect(grid(editor)).toEqual([['td:ar2', 'td:ar2', 'td:b'], ['td:c']])
    expect(selectedText(editor)).toBe('a')
  })

  it('copies a cell that spans columns, in a row', () => {
    editor = createEditor(
      '<table><tbody>' +
        '<tr><td colspan="2"><p>a</p></td></tr>' +
        '<tr><td><p>b</p></td><td><p>c</p></td></tr>' +
        '</tbody></table>',
    )
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.duplicateRow({ index: 0, select: false })).toBe(true)
    expect(grid(editor)).toEqual([['td:ac2'], ['td:ac2'], ['td:b', 'td:c']])
  })

  it('refuses a row or column that a cell spans across', () => {
    editor = createEditor(
      '<table><tbody>' +
        '<tr><td rowspan="2"><p>a</p></td><td colspan="2"><p>b</p></td></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
        '</tbody></table>',
    )
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().duplicateRow({ index: 0 })).toBe(false)
    expect(editor.can().duplicateRow({ index: 1 })).toBe(false)
    expect(editor.can().duplicateColumn({ index: 1 })).toBe(false)
    expect(editor.can().duplicateColumn({ index: 0 })).toBe(true)
  })

  it('refuses an index outside the table', () => {
    editor = createEditor(plain)
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().duplicateRow({ index: 2 })).toBe(false)
    expect(editor.can().duplicateColumn({ index: -1 })).toBe(false)
  })

  it('refuses a selection outside a table and a position outside the document', () => {
    editor = createEditor(`<p>before</p>${plain}`)
    editor.commands.setTextSelection(1)

    expect(editor.can().duplicateRow({ index: 0 })).toBe(false)
    expect(editor.can().duplicateColumn({ index: 0 })).toBe(false)
    expect(editor.can().duplicateRow({ index: 0, pos: editor.state.doc.content.size + 10 })).toBe(
      false,
    )
    expect(editor.commands.duplicateColumn({ index: 0, pos: -1 })).toBe(false)
  })

  it('copies a header column into a header column', () => {
    editor = createEditor(
      '<table><tbody>' +
        '<tr><th><p>a</p></th><td><p>b</p></td></tr>' +
        '<tr><th><p>c</p></th><td><p>d</p></td></tr>' +
        '</tbody></table>',
    )
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.duplicateColumn({ index: 0 })).toBe(true)
    expect(grid(editor)).toEqual([
      ['th:a', 'th:a', 'td:b'],
      ['th:c', 'th:c', 'td:d'],
    ])
  })

  it('reads pos in the document as it is at that step of a chain', () => {
    const tablePos = 8
    const inserted = '<p>x</p>'
    const insertedSize = 3

    editor = createEditor(`<p>before</p>${plain}`)
    editor.commands.setTextSelection(1)

    // The table moved down by the inserted paragraph, so its old position is in the text above.
    expect(
      editor
        .chain()
        .insertContentAt(0, inserted, { updateSelection: false })
        .duplicateRow({ index: 1, pos: tablePos })
        .run(),
    ).toBe(false)
    expect(grid(editor)).toHaveLength(2)

    editor.destroy()
    editor = createEditor(`<p>before</p>${plain}`)
    editor.commands.setTextSelection(1)

    expect(
      editor
        .chain()
        .insertContentAt(0, inserted, { updateSelection: false })
        .duplicateRow({ index: 1, pos: tablePos + insertedSize })
        .run(),
    ).toBe(true)
    expect(grid(editor)).toEqual([
      ['th:a', 'th:b@80'],
      ['td:c', 'td:d@80'],
      ['td:c', 'td:d@80'],
    ])
  })

  it("accepts the table's own position", () => {
    editor = createEditor(`<p>before</p>${plain}`)
    editor.commands.setTextSelection(1)

    expect(editor.commands.duplicateRow({ index: 0, pos: 8, select: false })).toBe(true)
    expect(grid(editor)).toEqual([
      ['th:a', 'th:b@80'],
      ['th:a', 'th:b@80'],
      ['td:c', 'td:d@80'],
    ])
  })

  it.each([
    ['duplicateRow', (editor: Editor) => editor.commands.duplicateRow({ index: 0, select: false })],
    [
      'duplicateColumn',
      (editor: Editor) => editor.commands.duplicateColumn({ index: 0, select: false }),
    ],
  ])('keeps a text cursor in its cell after %s without selecting', (_, duplicate) => {
    editor = createEditor(plain)

    // Inside the cell with the text `d`, after the copy in both cases.
    let cursor = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'd') {
        cursor = pos + 1
      }
    })
    editor.commands.setTextSelection(cursor)

    expect(duplicate(editor)).toBe(true)
    expect(editor.state.selection.$head.parent.textContent).toBe('d')
    expect(editor.state.selection.$head.parentOffset).toBe(1)
  })

  it('grows a selection of whole lines to a copy at the table edge without selecting', () => {
    editor = createEditor(plain)
    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.selectRow({ index: 0 })

    expect(editor.commands.duplicateColumn({ index: 1, select: false })).toBe(true)
    expect(selectedText(editor)).toBe('abb')

    editor.destroy()
    editor = createEditor(plain)
    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.selectColumn({ index: 0 })

    expect(editor.commands.duplicateRow({ index: 1, select: false })).toBe(true)
    expect(selectedText(editor)).toBe('acc')
  })

  it('duplicates in the outer table when a selected cell starts with a nested table', () => {
    editor = createEditor(
      '<table><tbody>' +
        '<tr><td><table><tbody><tr><td><p>n</p></td></tr></tbody></table></td><td><p>b</p></td></tr>' +
        '</tbody></table>',
    )

    const firstCellPos = 2
    const secondCellPos = firstCellPos + editor.state.doc.child(0).child(0).child(0).nodeSize

    // A cell selection starts inside its head cell, which here starts with the nested table.
    editor.view.dispatch(
      editor.state.tr.setSelection(
        CellSelection.create(editor.state.doc, secondCellPos, firstCellPos),
      ),
    )

    expect(editor.commands.duplicateRow({ index: 0, select: false })).toBe(true)
    expect(editor.state.doc.child(0).childCount).toBe(2)
    expect(editor.state.doc.child(0).child(0).child(0).child(0).childCount).toBe(1)
  })

  it('refuses a table with a missing cell, also when an earlier step of the chain created it', () => {
    const ragged = {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableCell',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a' }] }],
            },
            {
              type: 'tableCell',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'b' }] }],
            },
          ],
        },
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableCell',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'c' }] }],
            },
          ],
        },
      ],
    }
    const tablePos = 3

    editor = createEditor('<p>x</p>')
    editor.commands.setTextSelection(1)

    expect(
      editor
        .can()
        .chain()
        .insertContentAt(editor.state.doc.content.size, ragged)
        .duplicateColumn({ index: 1, select: false, pos: tablePos })
        .run(),
    ).toBe(false)

    let duplicated: boolean | undefined
    let rowsAfter: string[][] = []

    editor
      .chain()
      .insertContentAt(editor.state.doc.content.size, ragged)
      .command(({ tr, commands }) => {
        duplicated = commands.duplicateColumn({ index: 1, select: false, pos: tablePos })
        tr.doc.descendants(node => {
          if (node.type.name === 'tableRow') {
            const cells: string[] = []

            node.forEach(cell => cells.push(cell.textContent))
            rowsAfter.push(cells)
          }
        })

        return true
      })
      .run()

    expect(duplicated).toBe(false)
    expect(rowsAfter).toEqual([['a', 'b'], ['c']])
  })

  it('refuses a table whose rows have no cells', () => {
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
          { type: 'paragraph' },
          { type: 'table', content: [{ type: 'tableRow' }, { type: 'tableRow' }] },
        ],
      },
    })

    expect(editor.can().duplicateRow({ index: 0, pos: 2 })).toBe(false)
    expect(editor.commands.duplicateRow({ index: 0, pos: 2 })).toBe(false)
  })
})

describe('duplicating rows and columns against the table and row schema', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('does not duplicate a row of a table with a fixed row count', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.extend({ content: 'tableRow tableRow' }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: plain,
    })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().duplicateRow({ index: 0 })).toBe(false)
    expect(editor.commands.duplicateRow({ index: 0 })).toBe(false)
    expect(editor.state.doc.childCount).toBe(1)
    expect(grid(editor)).toHaveLength(2)
  })

  it('does not duplicate a column of rows with a single cell', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow.extend({ content: 'tableCell' }),
        TableCell,
        TableHeader,
      ],
      content: '<table><tbody><tr><td><p>a</p></td></tr><tr><td><p>b</p></td></tr></tbody></table>',
    })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().duplicateColumn({ index: 0 })).toBe(false)
    expect(editor.commands.duplicateColumn({ index: 0 })).toBe(false)
    expect(grid(editor)).toHaveLength(2)
  })
})
