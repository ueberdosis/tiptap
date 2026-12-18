import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { NodeSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const table = (attributes = '') =>
  `<table${attributes}><tbody><tr><td><p>a</p></td></tr></tbody></table><p>after</p>`

const createEditor = (content: string) =>
  new Editor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Table,
      TableRow,
      TableCell,
      TableHeader,
    ],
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
    expect(editor.getHTML()).not.toContain('data-tt-row-resize-below-content')
  })

  it('is parsed from the HTML and rendered back', () => {
    editor = createEditor(table(' data-tt-row-resize-below-content'))

    expect(setting(editor)).toBe(true)
    expect(editor.getHTML()).toContain('data-tt-row-resize-below-content')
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

  it('turned off, gives the exact rows of that table at least their height, in one step', () => {
    const row = (rowHeight: unknown) => ({
      type: 'tableRow',
      attrs: { rowHeight },
      content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }],
    })
    const exact = { rule: 'exact', value: 20 }
    const twoTables = (below: boolean) => ({
      type: 'doc',
      content: [
        {
          type: 'table',
          attrs: { rowResizeBelowContent: below },
          content: [row(exact), row({ rule: 'atLeast', value: 30 }), row(null)],
        },
        { type: 'table', content: [row(exact)] },
      ],
    })
    const heights = (editor: Editor) => {
      const found: unknown[] = []

      editor.state.doc.forEach(table => table.forEach(row => found.push(row.attrs.rowHeight)))

      return found
    }

    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: twoTables(false),
    })
    editor.commands.setTextSelection(3)

    editor.commands.setRowResizeBelowContent(true)
    expect(heights(editor)).toEqual([exact, { rule: 'atLeast', value: 30 }, null, exact])

    let transactions = 0

    editor.on('transaction', () => {
      transactions += 1
    })
    editor.commands.setRowResizeBelowContent(false)

    expect(transactions).toBe(1)
    expect(heights(editor)).toEqual([
      { rule: 'atLeast', value: 20 },
      { rule: 'atLeast', value: 30 },
      null,
      exact,
    ])
  })

  it('is set for a selected table, also one nested in a cell', () => {
    // Without `allowTableNodeSelection`, a node selection of a table becomes a cell selection.
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ allowTableNodeSelection: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody><tr><td><table><tbody><tr><td><p>a</p></td></tr></tbody></table></td></tr></tbody></table>',
    })

    // The outer table at 0, its row at 1, its cell at 2, the nested table at 3.
    editor.commands.setNodeSelection(3)

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect(editor.commands.setRowResizeBelowContent(true)).toBe(true)
    expect(setting(editor)).toBe(false)
    expect(editor.state.doc.nodeAt(3)?.attrs.rowResizeBelowContent).toBe(true)

    editor.commands.setNodeSelection(0)

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect(editor.commands.setRowResizeBelowContent(true)).toBe(true)
    expect(setting(editor)).toBe(true)
  })

  it('returns false outside a table', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(AFTER_TABLE)

    expect(editor.can().setRowResizeBelowContent(true)).toBe(false)
  })

  it('returns false for a selection of the whole document, which starts before the table', () => {
    editor = createEditor(table())
    editor.commands.selectAll()

    expect(editor.commands.setRowResizeBelowContent(true)).toBe(false)
    expect(setting(editor)).toBe(false)
  })
})
