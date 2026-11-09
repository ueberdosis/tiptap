import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<p>before</p><table><tbody>' +
  '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
  '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
  '</tbody></table>'

const createEditor = () =>
  new Editor({
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
    content,
  })

const cells = (editor: Editor) => {
  const found: Array<{ text: string; align: unknown; colwidth: unknown }> = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableCell') {
      found.push({ text: node.textContent, align: node.attrs.align, colwidth: node.attrs.colwidth })
    }
  })

  return found
}

// Positions in `content`: inside the cell with the text `a`, and the cells `a` and `d`.
const IN_FIRST_CELL = 12
const FIRST_CELL = 10
const LAST_CELL = 27

describe('cell commands', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  describe('setCellAttributes', () => {
    it('sets several attributes on the cell around the cursor', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.commands.setCellAttributes({ align: 'right', colwidth: [80] })).toBe(true)
      expect(cells(editor)[0]).toEqual({ text: 'a', align: 'right', colwidth: [80] })
      expect(cells(editor)[1]).toEqual({ text: 'b', align: null, colwidth: null })
    })

    it('sets them on every cell of a cell selection', () => {
      editor = createEditor()
      editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: LAST_CELL })

      editor.commands.setCellAttributes({ align: 'center' })

      expect(cells(editor).map(cell => cell.align)).toEqual([
        'center',
        'center',
        'center',
        'center',
      ])
    })

    it('returns false when nothing changes or outside a table', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.can().setCellAttributes({ align: null })).toBe(false)
      expect(editor.can().setCellAttributes({ misspelled: 'right' })).toBe(false)

      editor.commands.setTextSelection(2)

      expect(editor.can().setCellAttributes({ align: 'right' })).toBe(false)
    })
  })
})
