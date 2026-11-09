import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { AllSelection } from '@tiptap/pm/state'
import { CellSelection } from '@tiptap/pm/tables'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<p>before</p><table><tbody>' +
  '<tr><td><p>alpha</p><p>beta</p></td><td><p></p></td></tr>' +
  '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
  '</tbody></table>'

const createEditor = () =>
  new Editor({
    element: document.createElement('div'),
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
    content,
  })

// Inside "alpha", inside the empty second cell, and inside the paragraph before the table.
const IN_ALPHA = 13
const IN_EMPTY_CELL = 27
const BEFORE_TABLE = 2

// The `keyboardShortcut` command keeps only the steps of what a key does, not a new
// selection, so the key goes to the editor view directly. Mod is Ctrl outside macOS.
const selectAll = (editor: Editor) => {
  const event = new KeyboardEvent('keydown', { key: 'a', ctrlKey: true })

  editor.view.someProp('handleKeyDown', handle => handle(editor.view, event))
}

const selectedCellCount = (editor: Editor) => {
  let count = 0

  if (editor.state.selection instanceof CellSelection) {
    editor.state.selection.forEachCell(() => {
      count += 1
    })
  }

  return count
}

describe('select all in a table cell', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('selects the cell, then the table, then the document', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_ALPHA)

    selectAll(editor)

    const { from, to } = editor.state.selection

    expect(editor.state.doc.textBetween(from, to, '\n')).toBe('alpha\nbeta')

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(4)

    selectAll(editor)

    expect(editor.state.selection).toBeInstanceOf(AllSelection)
  })

  it('goes from an empty cell to the table', () => {
    editor = createEditor()
    editor.commands.setTextSelection(IN_EMPTY_CELL)

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(4)
  })

  it('goes from a cell selection to the table', () => {
    editor = createEditor()
    editor.commands.setCellSelection({ anchorCell: 10, headCell: 31 })

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(4)
  })

  it('selects the document outside a table', () => {
    editor = createEditor()
    editor.commands.setTextSelection(BEFORE_TABLE)

    selectAll(editor)

    expect(editor.state.selection).toBeInstanceOf(AllSelection)
  })
})
