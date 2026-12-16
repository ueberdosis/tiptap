import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { describe, expect, it } from 'vite-plus/test'

import { TableHeader } from '../header/table-header.js'
import { TableRow } from '../row/table-row.js'
import { Table } from '../table/table.js'
import { TableCell } from './table-cell.js'

describe('extension table cell', () => {
  const editorElClass = 'tiptap'
  let editor: Editor | null = null

  const createEditorEl = () => {
    const editorEl = document.createElement('div')

    editorEl.classList.add(editorElClass)
    document.body.appendChild(editorEl)
    return editorEl
  }
  const getEditorEl = () => document.querySelector(`.${editorElClass}`)

  it('should start with a Table', () => {
    const content =
      '<table style="width:100%"><tr><td>Firstname</td><td>Lastname</td><td>Age</td></tr><tr><td>Jill</td><td>Smith</td><td>50</td></tr><tr><td>Eve</td><td>Jackson</td><td>94</td></tr><tr><td>John</td><td>Doe</td><td>80</td></tr></table>'

    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell,
        TableHeader,
        TableRow,
        Table.configure({
          resizable: true,
        }),
      ],
      content,
    })

    expect(editor.getHTML()).toContain('Jackson')

    editor?.destroy()
    getEditorEl()?.remove()
  })

  it('should parse a single colWidth', () => {
    const content =
      '<table><tbody><tr><td colwidth="200">Name</td><td>Description</td></tr><tr><td>Cyndi Lauper</td><td>Singer</td><td>Songwriter</td><td>Actress</td></tr><tr><td>Marie Curie</td><td>Scientist</td><td>Chemist</td><td>Physicist</td></tr><tr><td>Indira Gandhi</td><td>Prime minister</td><td colspan="2">Politician</td></tr></tbody></table>'

    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell,
        TableHeader,
        TableRow,
        Table.configure({
          resizable: true,
        }),
      ],
      content,
    })

    // @ts-expect-error content is not guaranteed to be this shape
    expect(editor.getJSON().content[0].content[0].content[0].attrs.colwidth[0]).toBe(200)

    editor?.destroy()
    getEditorEl()?.remove()
  })

  it('should parse multiple colWidths', () => {
    const content =
      '<table><tbody><tr><td colwidth="200">Name</td><td colspan="3" colwidth="150,100">Description</td></tr><tr><td>Cyndi Lauper</td><td>Singer</td><td>Songwriter</td><td>Actress</td></tr><tr><td>Marie Curie</td><td>Scientist</td><td>Chemist</td><td>Physicist</td></tr><tr><td>Indira Gandhi</td><td>Prime minister</td><td colspan="2">Politician</td></tr></tbody></table>'

    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell,
        TableHeader,
        TableRow,
        Table.configure({
          resizable: true,
        }),
      ],
      content,
    })

    // @ts-expect-error content is not guaranteed to be this shape
    expect(editor.getJSON().content[0].content[0].content[1].attrs.colwidth).toEqual([150, 100])

    editor?.destroy()
    getEditorEl()?.remove()
  })

  it('should parse the colgroup col width for the first column', () => {
    const content =
      '<table><colgroup><col width="64" /><col /></colgroup><tbody><tr><td>hello</td><td>world</td></tr></tbody></table>'

    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell,
        TableHeader,
        TableRow,
        Table.configure({
          resizable: true,
        }),
      ],
      content,
    })

    const firstRow = editor.getJSON().content?.[0].content?.[0]

    expect(firstRow?.content?.[0].attrs?.colwidth).toEqual([64])
    expect(firstRow?.content?.[1].attrs?.colwidth).toBeNull()

    editor?.destroy()
    getEditorEl()?.remove()
  })

  it('should not serialize the default colspan and rowspan', () => {
    const content = '<table><tbody><tr><td>Cell</td></tr></tbody></table>'

    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell,
        TableHeader,
        TableRow,
        Table,
      ],
      content,
    })

    const html = editor.getHTML()

    expect(html).toContain('<td><p>Cell</p></td>')
    expect(html).not.toContain('colspan="1"')
    expect(html).not.toContain('rowspan="1"')

    editor?.destroy()
    getEditorEl()?.remove()
  })

  it('should not render configured spans for a cell with default spans', () => {
    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell.configure({ HTMLAttributes: { colspan: 2, rowspan: 2 } }),
        TableHeader,
        TableRow,
        Table,
      ],
      content: '<table><tr><td>Cell</td></tr></table>',
    })

    expect(editor.getHTML()).toContain('<td><p>Cell</p></td>')
    expect(editor.view.dom.querySelector('td')?.hasAttribute('colspan')).toBe(false)
    expect(editor.view.dom.querySelector('td')?.hasAttribute('rowspan')).toBe(false)

    editor.destroy()
    getEditorEl()?.remove()
  })

  it('should keep colspan and rowspan when a cell actually spans', () => {
    const content = '<table><tbody><tr><td colspan="2" rowspan="3">Cell</td></tr></tbody></table>'

    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell,
        TableHeader,
        TableRow,
        Table,
      ],
      content,
    })

    const html = editor.getHTML()

    expect(html).toContain('colspan="2"')
    expect(html).toContain('rowspan="3"')

    editor?.destroy()
    getEditorEl()?.remove()
  })

  it('should prefer the colwidth attribute over the colgroup col width', () => {
    const content =
      '<table><colgroup><col width="64" /><col /></colgroup><tbody><tr><td colwidth="200">hello</td><td>world</td></tr></tbody></table>'

    editor = new Editor({
      element: createEditorEl(),
      extensions: [
        DocumentExtension,
        TextExtension,
        ParagraphExtension,
        TableCell,
        TableHeader,
        TableRow,
        Table.configure({
          resizable: true,
        }),
      ],
      content,
    })

    // @ts-expect-error content is not guaranteed to be this shape
    expect(editor.getJSON().content[0].content[0].content[0].attrs.colwidth).toEqual([200])

    editor?.destroy()
    getEditorEl()?.remove()
  })
})
