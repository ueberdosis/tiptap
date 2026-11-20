import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const table = (attributes = '') =>
  `<table${attributes}><tbody><tr><td><p>a</p></td></tr></tbody></table><p>after</p>`

const createEditor = (content: string) =>
  new Editor({
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
    content,
  })

const setting = (editor: Editor) => editor.state.doc.firstChild?.attrs.rowResizeBelowContent

// Inside the cell `a`, and inside the paragraph after the table.
const IN_TABLE = 4
const AFTER_TABLE = 11

describe('rowResizeBelowContent', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('is off by default and leaves the HTML as it was', () => {
    editor = createEditor(table())

    expect(setting(editor)).toBe(false)
    expect(editor.getHTML()).not.toContain('data-row-resize-below-content')
  })

  it('is parsed from the HTML and rendered back', () => {
    editor = createEditor(table(' data-row-resize-below-content'))

    expect(setting(editor)).toBe(true)
    expect(editor.getHTML()).toContain('data-row-resize-below-content')
  })

  it('is set for the table around the selection', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setRowResizeBelowContent(true)).toBe(true)
    expect(setting(editor)).toBe(true)
    expect(editor.can().setRowResizeBelowContent(true)).toBe(false)

    expect(editor.commands.setRowResizeBelowContent(false)).toBe(true)
    expect(setting(editor)).toBe(false)
  })

  it('returns false outside a table', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(AFTER_TABLE)

    expect(editor.can().setRowResizeBelowContent(true)).toBe(false)
  })
})
