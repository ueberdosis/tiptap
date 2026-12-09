import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const createEditor = (content: string) =>
  new Editor({
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
    content: `<table><tbody>${content}</tbody></table>`,
  })

const colors = (editor: Editor) => {
  const found: unknown[] = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
      found.push(node.attrs.backgroundColor)
    }
  })

  return found
}

describe('cell background color', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('has no color by default and renders as before', () => {
    editor = createEditor('<tr><th><p>a</p></th><td><p>b</p></td></tr>')

    expect(colors(editor)).toEqual([null, null])
    expect(editor.getHTML()).toContain('<th><p>a</p></th><td><p>b</p></td>')
  })

  it('parses the color from the style', () => {
    editor = createEditor(
      '<tr><th style="background-color: #fde68a"><p>a</p></th>' +
        '<td style="background-color: rgb(1, 2, 3)"><p>b</p></td></tr>',
    )

    expect(colors(editor)).toEqual(['#fde68a', 'rgb(1, 2, 3)'])
  })

  it('takes the last background-color that is not rejected of the style', () => {
    editor = createEditor(
      '<tr><td style="background-color: red; background-color: blue"><p>a</p></td></tr>',
    )

    expect(colors(editor)).toEqual(['blue'])
  })

  it('keeps the earlier color when the last declaration is rejected', () => {
    editor = createEditor(
      '<tr><td style="background-color: red; background-color: "><p>a</p></td></tr>',
    )

    expect(colors(editor)).toEqual(['red'])
  })

  it('takes the declaration a browser renders: important first, invalid values skipped', () => {
    editor = createEditor(
      '<tr><td style="background-color: red !important; background-color: blue"><p>a</p></td>' +
        '<td style="background-color: red; background-color: not-a-color"><p>b</p></td></tr>',
    )

    expect(colors(editor)).toEqual(['red', 'red'])
  })

  it('takes the color of a later background shorthand and round-trips it', () => {
    editor = createEditor(
      '<tr><td style="background-color: red; background: blue"><p>a</p></td>' +
        '<td style="background-color: red; background: url(a.png) #fde68a no-repeat"><p>b</p></td>' +
        '<td style="background-color: red; background: url(a.png)"><p>c</p></td>' +
        '<td style="background: blue; background-color: red"><p>d</p></td>' +
        '<td style="background-color: red !important; background: blue"><p>e</p></td>' +
        '<td style="background-color: red; background: rgb(1, 2, 3)"><p>f</p></td></tr>',
    )

    const expected = ['blue', '#fde68a', null, 'red', 'red', 'rgb(1, 2, 3)']

    expect(colors(editor)).toEqual(expected)

    const html = editor.getHTML()

    expect(html).toContain('<td style="background-color: blue;">')

    editor.commands.setContent(html)

    expect(colors(editor)).toEqual(expected)
  })

  it('skips a background shorthand the browser rejects', () => {
    editor = createEditor(
      '<tr><td style="background-color: red; background: not-a-color"><p>a</p></td></tr>',
    )

    expect(colors(editor)).toEqual(['red'])
  })

  it('keeps a modern color that the parser of the environment does not know', () => {
    editor = createEditor(
      '<tr><td style="background-color: oklch(70% 0.1 200)"><p>a</p></td>' +
        '<td style="background-color: red; background-color: color-mix(in srgb, red, blue)"><p>b</p></td></tr>',
    )

    // happy-dom rejects both, so the second cell falls back to the color it does know.
    expect(colors(editor)).toEqual(['oklch(70% 0.1 200)', 'red'])
  })

  it('keeps a modern color in a background shorthand that the parser does not know', () => {
    editor = createEditor(
      '<tr><td style="background: oklch(70% 0.1 200)"><p>a</p></td>' +
        '<td style="background: url(a.png) oklch(70% 0.1 200) no-repeat"><p>b</p></td></tr>',
    )

    expect(colors(editor)).toEqual(['oklch(70% 0.1 200)', 'oklch(70% 0.1 200)'])
  })

  it('reads the color next to other declarations, and ignores an empty one', () => {
    editor = createEditor(
      '<tr><td style="text-align: right; background-color: #fde68a"><p>a</p></td>' +
        '<td style="background-color: ; color: red"><p>b</p></td></tr>',
    )

    expect(colors(editor)).toEqual(['#fde68a', null])
    expect(editor.state.doc.firstChild?.firstChild?.firstChild?.attrs.align).toBe('right')
  })

  it('renders the color of a header cell', () => {
    editor = createEditor('<tr><th style="background-color: #fde68a"><p>a</p></th></tr>')

    expect(editor.getHTML()).toContain('<th style="background-color: #fde68a;">')
  })

  it('renders the color inline and round-trips it', () => {
    editor = createEditor('<tr><td style="background-color: #fde68a"><p>a</p></td></tr>')

    const html = editor.getHTML()

    expect(html).toContain('<td style="background-color: #fde68a;">')

    editor.commands.setContent(html)

    expect(colors(editor)).toEqual(['#fde68a'])
  })

  it('keeps a custom property with a fallback, so a theme can remap the color', () => {
    const color = 'var(--tt-highlight-yellow, #faea89)'

    editor = createEditor(`<tr><td style="background-color: ${color}"><p>a</p></td></tr>`)

    expect(colors(editor)).toEqual([color])

    const html = editor.getHTML()

    expect(html).toContain(`<td style="background-color: ${color};">`)

    editor.commands.setContent(html)

    expect(colors(editor)).toEqual([color])
  })

  it('is set and cleared with setCellAttributes', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')
    editor.commands.setTextSelection(4)

    expect(editor.commands.setCellAttributes({ backgroundColor: 'red' })).toBe(true)
    expect(colors(editor)).toEqual(['red', null])

    expect(editor.commands.setCellAttributes({ backgroundColor: null })).toBe(true)
    expect(colors(editor)).toEqual([null, null])
  })

  it('renders nothing for a value that is not a CSS value', () => {
    editor = createEditor('<tr><td><p>a</p></td></tr>')
    editor.commands.setTextSelection(4)
    editor.commands.setCellAttributes({ backgroundColor: 'red; color: blue' })

    expect(editor.getHTML()).toContain('<td><p>a</p></td>')
  })
})
