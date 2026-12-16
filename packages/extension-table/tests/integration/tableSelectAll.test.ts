import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import HorizontalRule from '@tiptap/extension-horizontal-rule'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { AllSelection } from '@tiptap/pm/state'
import { CellSelection } from '@tiptap/pm/tables'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<p>before</p><table><tbody>' +
  '<tr><td><p>alpha</p><p>beta</p></td><td><p></p></td></tr>' +
  '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
  '</tbody></table>'

const createEditor = (html = content) =>
  new Editor({
    element: document.createElement('div'),
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Table,
      TableRow,
      TableCell,
      TableHeader,
    ],
    content: html,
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

  it('goes from a cell selection of the whole table to the document', () => {
    editor = createEditor()
    editor.commands.setCellSelection({ anchorCell: 10, headCell: 31 })
    selectAll(editor)

    selectAll(editor)

    expect(editor.state.selection).toBeInstanceOf(AllSelection)
  })

  it('goes from a text selection across two cells to the document', () => {
    editor = createEditor()
    // From "alpha" into "c" in the second row.
    editor.commands.setTextSelection({ from: IN_ALPHA, to: 34 })

    selectAll(editor)

    expect(editor.state.selection).toBeInstanceOf(AllSelection)
  })

  it('treats header cells like other cells', () => {
    editor = createEditor(
      '<table><tbody><tr><th><p>head</p></th></tr><tr><td><p>body</p></td></tr></tbody></table>',
    )
    // Inside "head".
    editor.commands.setTextSelection(5)

    selectAll(editor)

    const { from, to } = editor.state.selection

    expect(editor.state.doc.textBetween(from, to)).toBe('head')

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(2)
  })

  it('climbs one table at a time out of a nested table', () => {
    editor = createEditor(
      '<table><tbody><tr>' +
        '<td><table><tbody><tr><td><p>inner</p></td><td><p>x</p></td></tr></tbody></table></td>' +
        '<td><p>outer</p></td>' +
        '</tr></tbody></table>',
    )
    // Inside "inner": outer table, row and cell, then inner table, row and cell, then paragraph.
    editor.commands.setTextSelection(8)

    selectAll(editor)

    const { from, to } = editor.state.selection

    expect(editor.state.doc.textBetween(from, to)).toBe('inner')

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(2)
    expect((editor.state.selection as CellSelection).$anchorCell.depth).toBe(5)

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(2)
    expect((editor.state.selection as CellSelection).$anchorCell.depth).toBe(2)

    selectAll(editor)

    expect(editor.state.selection).toBeInstanceOf(AllSelection)
  })

  it('goes from a cell that starts with a nested table to the outer table', () => {
    editor = createEditor(
      '<table><tbody><tr>' +
        '<td><table><tbody><tr><td><p>inner</p></td></tr></tbody></table><p>tail</p></td>' +
        '<td><p>outer</p></td>' +
        '</tr></tbody></table>',
    )
    let inTail = -1

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'tail') {
        inTail = pos + 2
      }
    })
    editor.commands.setTextSelection(inTail)

    selectAll(editor)

    const { from, to } = editor.state.selection

    expect(editor.state.doc.textBetween(from, to)).toBe('innertail')

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(2)
    expect((editor.state.selection as CellSelection).$anchorCell.depth).toBe(2)
  })

  it('goes from a text selection across two cells of a nested table to the outer cell', () => {
    editor = createEditor(
      '<table><tbody><tr>' +
        '<td><table><tbody><tr><td><p>inner</p></td><td><p>x</p></td></tr></tbody></table></td>' +
        '<td><p>outer</p></td>' +
        '</tr></tbody></table>',
    )
    const positions: Record<string, number> = {}

    editor.state.doc.descendants((node, pos) => {
      if (node.isText) {
        positions[node.text!] = pos
      }
    })
    editor.commands.setTextSelection({ from: positions.inner + 1, to: positions.x + 1 })

    selectAll(editor)

    const { from, to } = editor.state.selection

    expect(editor.state.doc.textBetween(from, to)).toBe('innerx')
    expect(editor.state.selection).not.toBeInstanceOf(CellSelection)
  })

  it('goes from some cells of a nested table to the whole nested table', () => {
    editor = createEditor(
      '<table><tbody><tr>' +
        '<td><table><tbody><tr><td><p>inner</p></td><td><p>x</p></td></tr></tbody></table></td>' +
        '<td><p>outer</p></td>' +
        '</tr></tbody></table>',
    )
    // The cell with "inner" is the first of the two cells of the nested table.
    editor.commands.setCellSelection({ anchorCell: 5, headCell: 5 })

    expect(selectedCellCount(editor)).toBe(1)

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(2)
    expect((editor.state.selection as CellSelection).$anchorCell.depth).toBe(5)

    selectAll(editor)

    expect(selectedCellCount(editor)).toBe(2)
    expect((editor.state.selection as CellSelection).$anchorCell.depth).toBe(2)
  })

  it('selects the document outside a table', () => {
    editor = createEditor()
    editor.commands.setTextSelection(BEFORE_TABLE)

    selectAll(editor)

    expect(editor.state.selection).toBeInstanceOf(AllSelection)
  })

  describe('a cell whose content a text selection cannot cover', () => {
    const createEditorWithRule = (html: string) =>
      new Editor({
        element: document.createElement('div'),
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          HorizontalRule,
          Table,
          TableRow,
          TableCell,
          TableHeader,
        ],
        content: html,
      })

    const textPos = (text: string) => {
      let found = -1

      editor!.state.doc.descendants((node, pos) => {
        if (node.isText && node.text === text) {
          found = pos + 1
        }
      })

      return found
    }

    // The first cell alone is selected as a cell, in the outer table.
    const expectFirstCellSelected = () => {
      expect(selectedCellCount(editor!)).toBe(1)
      expect((editor!.state.selection as CellSelection).$anchorCell.depth).toBe(2)
      expect((editor!.state.selection as CellSelection).$anchorCell.pos).toBe(2)
    }

    it('selects a cell with a horizontal rule at both edges as a cell, then the table', () => {
      editor = createEditorWithRule(
        '<table><tbody><tr><td><hr><p>text</p><hr></td><td><p>b</p></td></tr></tbody></table>',
      )
      editor.commands.setTextSelection(textPos('text'))

      selectAll(editor)

      expectFirstCellSelected()

      selectAll(editor)

      expect(selectedCellCount(editor)).toBe(2)
    })

    it('selects only the cell from an empty paragraph followed by a horizontal rule', () => {
      editor = createEditorWithRule(
        '<table><tbody><tr><td><p></p><hr></td><td><p>b</p></td></tr></tbody></table>',
      )
      // Inside the empty paragraph of the first cell.
      editor.commands.setTextSelection(4)

      selectAll(editor)

      expectFirstCellSelected()

      selectAll(editor)

      expect(selectedCellCount(editor)).toBe(2)
    })

    it('keeps a one-cell table when Delete follows the first select all', () => {
      editor = createEditorWithRule(
        '<table><tbody><tr><td><hr><p>text</p></td></tr></tbody></table>',
      )
      editor.commands.setTextSelection(textPos('text'))

      selectAll(editor)

      const { from, to } = editor.state.selection

      expect(editor.state.doc.textBetween(from, to)).toBe('text')

      editor.view.someProp('handleKeyDown', handle =>
        handle(editor!.view, new KeyboardEvent('keydown', { key: 'Delete' })),
      )

      expect(editor.state.doc.firstChild?.type.name).toBe('table')
      expect(editor.state.doc.textContent).toBe('')
    })

    it('selects the one-cell table on the second select all', () => {
      editor = createEditorWithRule(
        '<table><tbody><tr><td><hr><p>text</p></td></tr></tbody></table>',
      )
      editor.commands.setTextSelection(textPos('text'))

      selectAll(editor)
      selectAll(editor)

      expect(selectedCellCount(editor)).toBe(1)

      selectAll(editor)

      expect(editor.state.selection).toBeInstanceOf(AllSelection)
    })

    it('selects a cell that holds only a horizontal rule as a cell', () => {
      editor = createEditorWithRule(
        '<table><tbody><tr><td><hr></td><td><p>b</p></td></tr></tbody></table>',
      )
      editor.commands.setNodeSelection(3)

      selectAll(editor)

      expectFirstCellSelected()
    })

    it('selects the only cell when it holds just a horizontal rule', () => {
      editor = createEditorWithRule(
        '<p>before</p><table><tbody><tr><td><hr></td></tr></tbody></table>',
      )
      // The rule, inside the paragraph, row and cell that come before it.
      editor.commands.setNodeSelection(11)

      expect(editor.state.doc.nodeAt(editor.state.selection.from)?.type.name).toBe('horizontalRule')

      selectAll(editor)

      expect(selectedCellCount(editor)).toBe(1)
    })

    it('does not get stuck on a nested table whose last cell is empty', () => {
      editor = createEditorWithRule(
        '<table><tbody><tr>' +
          '<td><p>para</p><table><tbody><tr><td><p>n</p></td><td><p></p></td></tr></tbody></table></td>' +
          '<td><p>b</p></td>' +
          '</tr></tbody></table>',
      )
      editor.commands.setTextSelection(textPos('para'))

      selectAll(editor)

      expectFirstCellSelected()

      selectAll(editor)

      expect(selectedCellCount(editor)).toBe(2)

      selectAll(editor)

      expect(editor.state.selection).toBeInstanceOf(AllSelection)
    })
  })
})
