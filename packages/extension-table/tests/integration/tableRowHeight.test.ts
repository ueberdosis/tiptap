import {
  Editor,
  Extension,
  DocumentExtension,
  ParagraphExtension,
  TextExtension,
} from '@tiptap/core'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { DOMSerializer } from '@tiptap/pm/model'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const createEditor = (row: string) =>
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

    expect(firstRow(editor)?.attrs.rowHeight).toBeNull()
    expect(editor.getHTML()).toContain('<tr><td>')
  })

  it('reads a long run of digits quickly and rejects what is not a number', () => {
    // The `height` attribute, since happy-dom parses a long `style` slowly on its own.
    const digits = '1'.repeat(50000)
    const started = performance.now()

    editor = createEditor(`<tr height="${digits}x"><td><p>a</p></td></tr>`)

    expect(performance.now() - started).toBeLessThan(1000)
    expect(firstRow(editor)?.attrs.rowHeight).toBeNull()

    editor.destroy()
    editor = createEditor('<tr style="height: 1.px"><td><p>a</p></td></tr>')

    expect(firstRow(editor)?.attrs.rowHeight).toBeNull()

    editor.destroy()
    editor = createEditor('<tr style="height: .5in"><td><p>a</p></td></tr>')

    expect(firstRow(editor)?.attrs.rowHeight).toEqual({ rule: 'atLeast', value: 48 })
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
    ['an auto rule without a height', '<tr data-tt-height-rule="auto">', { rule: 'auto' }],
    ['a point height attribute', '<tr height="30pt">', { rule: 'atLeast', value: 40 }],
    ['a centimeter height', '<tr style="height: 1cm">', { rule: 'atLeast', value: 37.8 }],
    ['a millimeter height', '<tr style="height: 10mm">', { rule: 'atLeast', value: 37.8 }],
    ['an inch height', '<tr style="height: 0.5in">', { rule: 'atLeast', value: 48 }],
    ['a height without a leading digit', '<tr height=".5in">', { rule: 'atLeast', value: 48 }],
    [
      "Word's exact height",
      '<tr style="height: 1cm; mso-height-rule: exactly">',
      { rule: 'exact', value: 37.8 },
    ],
    [
      "Word's at least height",
      '<tr style="height: 1cm; mso-height-rule: atleast">',
      { rule: 'atLeast', value: 37.8 },
    ],
    ['a height of 0 as none', '<tr style="height: 0px">', null],
    ['a height in another unit as none', '<tr style="height: 2em">', null],
  ])('parses %s', (_, tag, height) => {
    editor = createEditor(`${tag}<td><p>a</p></td></tr>`)

    expect(firstRow(editor)?.attrs.rowHeight).toEqual(height)
  })

  it('parses an exact row from the Word clipboard', () => {
    editor = createEditor(
      '<tr style="mso-yfti-irow:0;height:1.0cm;mso-height-rule:exactly">' +
        '<td valign=top style="height:1.0cm;mso-height-rule:exactly"><p>x</p></td></tr>',
    )

    expect(firstRow(editor)?.attrs.rowHeight).toEqual({ rule: 'exact', value: 37.8 })
  })

  it.each([
    [
      { rule: 'atLeast', value: 40 },
      '<tr data-tt-height-rule="atLeast" style="height: 40px; --tt-table-row-exact-height: none;">',
    ],
    [
      { rule: 'exact', value: 40 },
      '<tr data-tt-height-rule="exact" style="height: 40px; --tt-table-row-exact-height: 40px;">',
    ],
    [
      { rule: 'auto' },
      '<tr data-tt-height-rule="auto" style="height: auto; --tt-table-row-exact-height: none;">',
    ],
  ])('renders %j', (height, tag) => {
    editor = createEditor('<tr><td><p>a</p></td></tr>')

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(1, 'rowHeight', height)

      return true
    })

    expect(editor.getHTML()).toContain(tag)
  })

  it('renders nothing for an invalid height', () => {
    editor = createEditor('<tr><td><p>a</p></td></tr>')

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(1, 'rowHeight', { rule: 'exact' })

      return true
    })

    expect(editor.getHTML()).toContain('<tr><td>')

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(1, 'rowHeight', { rule: 'exact', value: Infinity })

      return true
    })

    expect(editor.getHTML()).toContain('<tr><td>')
  })

  it('reads a height too large to be a number, or one that rounds to 0, as no height', () => {
    editor = createEditor(`<tr style="height: ${'1'.repeat(310)}px"><td><p>a</p></td></tr>`)

    expect(firstRow(editor)?.attrs.rowHeight).toBeNull()

    editor.destroy()
    editor = createEditor('<tr style="height: 0.004px"><td><p>a</p></td></tr>')

    expect(firstRow(editor)?.attrs.rowHeight).toBeNull()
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

  it('renders an exact height as its HTML reads back', () => {
    editor = createEditor('<tr><td><p>a</p></td></tr><tr><td><p>b</p></td></tr>')

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(1, 'rowHeight', { rule: 'exact', value: 0.004 })
      tr.setNodeAttribute(1 + firstRow(editor!)!.nodeSize, 'rowHeight', {
        rule: 'exact',
        value: 40.004,
      })

      return true
    })

    const html = editor.getHTML()

    // A height that rounds to 0 is no height, in the editor as in the parser.
    expect(html).toContain('<tr><td>')
    expect(html).toContain('style="height: 40px; --tt-table-row-exact-height: 40px;"')

    editor.commands.setContent(html)

    const rows = editor.state.doc.firstChild!.content.content

    expect(rows.map(row => row.attrs.rowHeight)).toEqual([null, { rule: 'exact', value: 40 }])
    expect(editor.getHTML()).toBe(html)
  })

  it('sets the height of every row with selected cells', () => {
    editor = createEditor(
      '<tr><td><p>a</p></td></tr><tr><td><p>b</p></td></tr><tr><td><p>c</p></td></tr>',
    )

    const height = { rule: 'exact', value: 40 }

    editor.chain().setCellSelection({ anchorCell: 2, headCell: 9 }).run()
    editor.commands.updateAttributes('tableRow', { rowHeight: height })

    const rows = editor.state.doc.firstChild!.content.content

    expect(rows.map(row => row.attrs.rowHeight)).toEqual([height, height, null])
  })

  it("writes Word's exact rule into copied HTML only, for exact rows only", () => {
    editor = new Editor({
      element: document.createElement('div'),
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow.configure({ wordClipboard: true }),
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody>' +
        '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td></tr>' +
        '<tr style="height: 30px"><td><p>b</p></td></tr>' +
        '</tbody></table>',
    })

    const { doc } = editor.state
    const { dom } = editor.view.serializeForClipboard(doc.slice(0, doc.content.size))
    const [exact, atLeast] = Array.from(dom.querySelectorAll('tr'))

    expect(exact.getAttribute('style')).toBe(
      'height: 40px; --tt-table-row-exact-height: 40px; mso-height-rule: exactly;',
    )
    expect(atLeast.getAttribute('style')).not.toContain('mso-height-rule')
    expect(editor.getHTML()).not.toContain('mso-height-rule')

    editor.commands.setContent(dom.innerHTML)

    expect(firstRow(editor)?.attrs.rowHeight).toEqual({ rule: 'exact', value: 40 })
  })

  it('leaves the clipboard alone without the wordClipboard option', () => {
    editor = new Editor({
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
      content:
        '<table><tbody>' +
        '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td></tr>' +
        '</tbody></table>',
    })

    const { doc } = editor.state
    const { dom } = editor.view.serializeForClipboard(doc.slice(0, doc.content.size))

    expect(dom.querySelector('tr')?.getAttribute('style')).not.toContain('mso-height-rule')
    expect(editor.view.someProp('clipboardSerializer')).toBeUndefined()
  })

  it('leaves the clipboard to a clipboardSerializer in editorProps', () => {
    const element = document.createElement('div')

    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow.configure({ wordClipboard: true }),
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody>' +
        '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td></tr>' +
        '</tbody></table>',
    })
    editor.setOptions({
      editorProps: { clipboardSerializer: DOMSerializer.fromSchema(editor.schema) },
    })

    const { doc } = editor.state
    const { dom } = editor.view.serializeForClipboard(doc.slice(0, doc.content.size))

    expect(dom.querySelector('tr')?.getAttribute('style')).not.toContain('mso-height-rule')
  })

  it('keeps a numeric height that an app defines with addGlobalAttributes', () => {
    const NumericRowHeight = Extension.create({
      name: 'numericRowHeight',

      addGlobalAttributes() {
        return [
          {
            types: ['tableRow'],
            attributes: {
              height: {
                default: null,
                parseHTML: element =>
                  Number.parseFloat(element.getAttribute('data-height') ?? '') || null,
                renderHTML: attributes =>
                  attributes.height === null
                    ? {}
                    : { 'data-height': (attributes.height as number).toFixed() },
              },
            },
          },
        ]
      },
    })

    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow,
        TableCell,
        TableHeader,
        NumericRowHeight,
      ],
      content:
        '<table><tbody>' +
        '<tr data-height="40" data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td></tr>' +
        '</tbody></table>',
    })

    expect(firstRow(editor)?.attrs.height).toBe(40)
    expect(firstRow(editor)?.attrs.rowHeight).toEqual({ rule: 'exact', value: 40 })
    expect(() => editor!.getHTML()).not.toThrow()
    expect(editor.getHTML()).toContain('data-height="40"')
  })
})
