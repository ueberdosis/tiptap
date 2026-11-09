import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { CellSelection } from '@tiptap/pm/tables'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<p>before</p><table><tbody>' +
  '<tr><td><p>a</p></td><td><p>b</p></td><td><p>c</p></td></tr>' +
  '<tr><td><p>d</p></td><td><p>e</p></td><td><p>f</p></td></tr>' +
  '<tr><td><p>g</p></td><td><p>h</p></td><td><p>i</p></td></tr>' +
  '</tbody></table>'

const createEditor = () =>
  new Editor({
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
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

  it('refuses an index outside the table or a position outside a table', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().selectRow({ index: 3 })).toBe(false)
    expect(editor.can().selectColumn({ index: -1 })).toBe(false)
    expect(editor.can().selectRow({ index: 0, pos: 1 })).toBe(false)
    expect(editor.can().selectRow({ index: 0 })).toBe(true)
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
})
