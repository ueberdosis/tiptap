import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const createEditor = (content: string, markCursorCell = true) =>
  new Editor({
    extensions: [
      Document,
      Paragraph,
      Text,
      Table.configure({ markCursorCell }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content,
  })

const twoCells = '<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr></tbody></table><p>c</p>'

// The text of each cell marked as the cursor cell.
const marked = (editor: Editor) =>
  Array.from(editor.view.dom.querySelectorAll('[data-tt-cursor-cell]')).map(
    cell => cell.textContent,
  )

// Positions in `twoCells`: inside `a`, inside `b`, the cells `a` and `b`, and the paragraph `c`.
const IN_A = 4
const IN_B = 9
const CELL_A = 2
const CELL_B = 7
const IN_C = 15

describe('markCursorCell', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('marks the cell that holds the cursor and follows it', () => {
    editor = createEditor(twoCells)
    editor.commands.setTextSelection(IN_A)

    expect(marked(editor)).toEqual(['a'])

    editor.commands.setTextSelection(IN_B)

    expect(marked(editor)).toEqual(['b'])

    editor.commands.setTextSelection(IN_C)

    expect(marked(editor)).toEqual([])
  })

  it('marks no cell during a cell selection', () => {
    editor = createEditor(twoCells)
    editor.commands.setCellSelection({ anchorCell: CELL_A, headCell: CELL_B })

    expect(marked(editor)).toEqual([])
  })

  it('marks only the innermost cell of a nested table', () => {
    editor = createEditor(
      '<table><tbody><tr><td><table><tbody><tr><td><p>x</p></td></tr></tbody></table></td></tr></tbody></table>',
    )
    // Inside `x`: table, row, outer cell, inner table, row, inner cell, paragraph.
    editor.commands.setTextSelection(7)

    expect(marked(editor)).toEqual(['x'])
    expect(
      editor.view.dom.querySelector('[data-tt-cursor-cell]')?.querySelector('table'),
    ).toBeNull()
  })

  it('marks a header cell', () => {
    editor = createEditor('<table><tbody><tr><th><p>h</p></th></tr></tbody></table>')
    editor.commands.setTextSelection(4)

    const cell = editor.view.dom.querySelector('[data-tt-cursor-cell]')

    expect(cell?.tagName).toBe('TH')
    expect(cell?.textContent).toBe('h')
  })

  it('moves the mark from a nested cell to the cell around its table', () => {
    editor = createEditor(
      '<table><tbody><tr>' +
        '<td><table><tbody><tr><td><p>x</p></td></tr></tbody></table><p>y</p></td>' +
        '</tr></tbody></table>',
    )
    // Inside `x`, then inside `y` after the inner table, which ends at 12.
    editor.commands.setTextSelection(7)

    expect(marked(editor)).toEqual(['x'])

    editor.commands.setTextSelection(13)

    expect(marked(editor)).toEqual(['xy'])
  })

  it('is off by default and never reaches the HTML', () => {
    editor = createEditor(twoCells, false)
    editor.commands.setTextSelection(IN_A)

    expect(marked(editor)).toEqual([])

    editor.destroy()
    editor = createEditor(twoCells)
    editor.commands.setTextSelection(IN_A)

    expect(editor.getHTML()).not.toContain('data-tt-cursor-cell')
  })
})
