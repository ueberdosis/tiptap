import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { CellSelection } from '@tiptap/pm/tables'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const row = (...cells: string[]) =>
  `<tr>${cells.map(cell => `<td><p>${cell}</p></td>`).join('')}</tr>`
const header = (...cells: string[]) =>
  `<tr>${cells.map(cell => `<th><p>${cell}</p></th>`).join('')}</tr>`
const table = (...rows: string[]) => `<table><tbody>${rows.join('')}</tbody></table>`

const createEditor = (content: string) =>
  new Editor({
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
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

  it('sorts the table at a given position in a chain after another command', () => {
    editor = createEditor(`<p>before</p>${table(row('b'), row('a'))}`)
    editor.commands.setTextSelection(2)

    editor
      .chain()
      .insertContentAt(0, '<p>x</p>', { updateSelection: false })
      .sortByColumn({ index: 0, pos: 15 })
      .run()

    expect(grid(editor)).toEqual(['a', 'b'])
  })
})
