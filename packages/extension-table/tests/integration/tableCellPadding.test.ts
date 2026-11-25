import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import {
  normalizeCellPadding,
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const createEditor = (content: string, element?: HTMLElement) =>
  new Editor({
    element,
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
    content,
  })

const table = (tableStyle = '', cellStyle = '') =>
  `<table${tableStyle ? ` style="${tableStyle}"` : ''}><tbody><tr>` +
  `<td${cellStyle ? ` style="${cellStyle}"` : ''}><p>a</p></td><td><p>b</p></td>` +
  '</tr></tbody></table><p>after</p>'

const tableNode = (editor: Editor) => editor.state.doc.firstChild!
const firstCell = (editor: Editor) => tableNode(editor).firstChild!.firstChild!

const IN_TABLE = 4
const AFTER_TABLE = 15

describe('cell padding', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
    document.body.innerHTML = ''
  })

  it('has none by default and renders as before', () => {
    editor = createEditor(table())

    expect(tableNode(editor).attrs.cellPadding).toBeNull()
    expect(firstCell(editor).attrs.padding).toBeNull()
    expect(editor.getHTML()).not.toContain('--tt-table-cell-padding')
  })

  it('parses the table and cell padding from their custom properties and renders them back', () => {
    editor = createEditor(
      table(
        '--tt-table-cell-padding-top: 4px; --tt-table-cell-padding-left: 10px',
        '--tt-table-cell-padding-top: 0px',
      ),
    )

    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 4, left: 10 })
    expect(firstCell(editor).attrs.padding).toEqual({ top: 0 })

    const html = editor.getHTML()

    expect(html).toContain('--tt-table-cell-padding-top: 4px; --tt-table-cell-padding-left: 10px')
    expect(html).toContain('<td style="--tt-table-cell-padding-top: 0px;">')

    editor.commands.setContent(html)

    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 4, left: 10 })
    expect(firstCell(editor).attrs.padding).toEqual({ top: 0 })
  })

  it('sets the table padding for the table around the selection, and removes it', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableCellPadding({ top: 4, bottom: 4 })).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 4, bottom: 4 })
    expect(editor.can().setTableCellPadding({ top: 4, bottom: 4 })).toBe(false)

    expect(editor.commands.setTableCellPadding(null)).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toBeNull()
  })

  it('returns false outside a table', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(AFTER_TABLE)

    expect(editor.can().setTableCellPadding({ top: 4 })).toBe(false)
  })

  it('shows the table padding on the table element in the editor', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = createEditor(table('--tt-table-cell-padding-right: 12px'), element)

    const tableElement = element.querySelector('table')!

    expect(tableElement.style.getPropertyValue('--tt-table-cell-padding-right')).toBe('12px')
  })

  it('shows it on a resizable table, and after a change, through TableView', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        Document,
        Paragraph,
        Text,
        Table.configure({ resizable: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table('--tt-table-cell-padding-top: 4px'),
    })

    const property = (name: string) => element.querySelector('table')!.style.getPropertyValue(name)

    expect(element.querySelector('.tableWrapper > table')).not.toBeNull()
    expect(property('--tt-table-cell-padding-top')).toBe('4px')

    editor.chain().setTextSelection(IN_TABLE).setTableCellPadding({ left: 12 }).run()

    expect(property('--tt-table-cell-padding-top')).toBe('')
    expect(property('--tt-table-cell-padding-left')).toBe('12px')
  })

  it('keeps only sides with a number of at least 0', () => {
    expect(normalizeCellPadding({ top: 2, right: -1, bottom: 'x', left: 0 })).toEqual({
      top: 2,
      left: 0,
    })
    expect(normalizeCellPadding({})).toBeNull()
    expect(normalizeCellPadding('4px')).toBeNull()
  })
})
