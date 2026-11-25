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

const firstRow = (editor: Editor) => editor.state.doc.firstChild?.firstChild

describe('table row height', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('keeps rows without a height as they are', () => {
    editor = createEditor('<tr><td><p>a</p></td></tr>')

    expect(firstRow(editor)?.attrs.height).toBeNull()
    expect(editor.getHTML()).toContain('<tr><td>')
  })

  it.each([
    ['a pixel height as at least', '<tr style="height: 40px">', { rule: 'atLeast', value: 40 }],
    ['a point height in pixels', '<tr style="height: 30pt">', { rule: 'atLeast', value: 40 }],
    ['the height attribute', '<tr height="24">', { rule: 'atLeast', value: 24 }],
    [
      'an exact height',
      '<tr data-tt-height-rule="exact" style="height: 40px">',
      { rule: 'exact', value: 40 },
    ],
    ['an auto height', '<tr style="height: auto">', { rule: 'auto' }],
    ['a height in another unit as none', '<tr style="height: 2em">', null],
  ])('parses %s', (_, tag, height) => {
    editor = createEditor(`${tag}<td><p>a</p></td></tr>`)

    expect(firstRow(editor)?.attrs.height).toEqual(height)
  })

  it.each([
    [
      { rule: 'atLeast', value: 40 },
      '<tr data-tt-height-rule="atLeast" style="height: 40px; --tt-table-row-exact-height: initial;">',
    ],
    [
      { rule: 'exact', value: 40 },
      '<tr data-tt-height-rule="exact" style="height: 40px; --tt-table-row-exact-height: 40px;">',
    ],
    [
      { rule: 'auto' },
      '<tr data-tt-height-rule="auto" style="height: auto; --tt-table-row-exact-height: initial;">',
    ],
  ])('renders %j', (height, tag) => {
    editor = createEditor('<tr><td><p>a</p></td></tr>')

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(1, 'height', height)

      return true
    })

    expect(editor.getHTML()).toContain(tag)
  })

  it('renders nothing for an invalid height', () => {
    editor = createEditor('<tr><td><p>a</p></td></tr>')

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(1, 'height', { rule: 'exact' })

      return true
    })

    expect(editor.getHTML()).toContain('<tr><td>')
  })

  it('round-trips every rule through HTML', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td></tr>' +
        '<tr style="height: 30px"><td><p>b</p></td></tr>' +
        '<tr style="height: auto"><td><p>c</p></td></tr>',
    )

    const json = editor.getJSON()

    editor.commands.setContent(editor.getHTML())

    expect(editor.getJSON()).toEqual(json)
  })
})
