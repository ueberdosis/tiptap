import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const createEditor = (row: string) =>
  new Editor({
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
    content: `<table><tbody>${row}</tbody></table>`,
  })

const alignments = (editor: Editor) => {
  const found: unknown[] = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
      found.push(node.attrs.verticalAlign)
    }
  })

  return found
}

// Inside the first cell.
const IN_CELL = 4

describe('cell vertical alignment', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('has none by default and renders as before', () => {
    editor = createEditor('<tr><th><p>a</p></th><td><p>b</p></td></tr>')

    expect(alignments(editor)).toEqual([null, null])
    expect(editor.getHTML()).toContain('<th><p>a</p></th><td><p>b</p></td>')
  })

  it('parses the style, the valign attribute and Word\'s "center"', () => {
    editor = createEditor(
      '<tr><th style="vertical-align: bottom"><p>a</p></th>' +
        '<td valign="middle"><p>b</p></td><td valign="center"><p>c</p></td>' +
        '<td style="vertical-align: baseline"><p>d</p></td></tr>',
    )

    expect(alignments(editor)).toEqual(['bottom', 'middle', 'middle', null])
  })

  it('falls back to valign when the style holds a value it does not know', () => {
    editor = createEditor(
      '<tr><td style="vertical-align: baseline" valign="middle"><p>a</p></td></tr>',
    )

    expect(alignments(editor)).toEqual(['middle'])
  })

  it('renders align and verticalAlign in one style and reads both back', () => {
    editor = createEditor(
      '<tr><td style="text-align: center; vertical-align: bottom"><p>a</p></td></tr>',
    )

    const html = editor.getHTML()

    expect(html).toMatch(/<td style="[^"]*text-align: center[^"]*vertical-align: bottom/)

    editor.commands.setContent(html)

    expect(alignments(editor)).toEqual(['bottom'])
    expect(editor.state.doc.firstChild!.firstChild!.firstChild!.attrs.align).toBe('center')
  })

  it('sets every cell of a cell selection, header cells included', () => {
    editor = createEditor('<tr><th><p>a</p></th><td><p>b</p></td></tr>')
    // The header cell starts at 2 and the cell at 7.
    editor.commands.setCellSelection({ anchorCell: 2, headCell: 7 })

    editor.commands.setCellAttribute('verticalAlign', 'bottom')

    expect(alignments(editor)).toEqual(['bottom', 'bottom'])
    expect(editor.getHTML()).toContain('<th style="vertical-align: bottom;">')
  })

  it('renders an inline vertical-align and reads it back', () => {
    editor = createEditor('<tr><td valign="bottom"><p>a</p></td></tr>')

    const html = editor.getHTML()

    expect(html).toContain('<td style="vertical-align: bottom;">')

    editor.commands.setContent(html)

    expect(alignments(editor)).toEqual(['bottom'])
  })

  it('is set and removed with setCellAttribute', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')
    editor.commands.setTextSelection(IN_CELL)

    expect(editor.commands.setCellAttribute('verticalAlign', 'middle')).toBe(true)
    expect(alignments(editor)).toEqual(['middle', null])

    editor.commands.setCellAttribute('verticalAlign', null)

    expect(alignments(editor)).toEqual([null, null])
  })

  it('renders nothing for a value it does not know', () => {
    editor = createEditor('<tr><td><p>a</p></td></tr>')
    editor.commands.setTextSelection(IN_CELL)
    editor.commands.setCellAttribute('verticalAlign', 'sideways')

    expect(editor.getHTML()).toContain('<td><p>a</p></td>')
  })
})
