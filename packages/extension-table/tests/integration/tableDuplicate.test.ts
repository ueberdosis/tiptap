import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { CellSelection } from '@tiptap/pm/tables'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const plain =
  '<table><tbody>' +
  '<tr><th><p>a</p></th><th colwidth="80"><p>b</p></th></tr>' +
  '<tr><td><p>c</p></td><td colwidth="80"><p>d</p></td></tr>' +
  '</tbody></table>'

const createEditor = (content: string) =>
  new Editor({
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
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

  it('duplicates in the table at a given position and in a chain', () => {
    editor = createEditor(`<p>before</p>${plain}`)
    editor.commands.setTextSelection(1)

    editor
      .chain()
      .insertContentAt(0, '<p>x</p>', { updateSelection: false })
      .duplicateRow({ index: 1, pos: 16 })
      .run()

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
})
