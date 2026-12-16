import { Editor, generateHTML } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<table><tbody>' +
  '<tr data-tt-height-rule="exact" style="height: 40px"><th><p>a</p></th><td><p>b</p></td></tr>' +
  '</tbody></table>'

const createEditor = (clipToRowHeight: boolean, html = content) =>
  new Editor({
    element: document.createElement('div'),
    extensions: [
      Document,
      Paragraph,
      Text,
      Table,
      TableRow,
      TableCell.configure({ clipToRowHeight }),
      TableHeader.configure({ clipToRowHeight }),
    ],
    content: html,
  })

const wrapper =
  '<div data-tt-cell-content="" style="display: flow-root; max-height: calc(var(--tt-table-row-exact-height, var(--tt-table-style-row-exact-height)) - var(--tt-table-cell-padding-top, var(--tt-table-style-cell-padding-top, var(--tt-table-default-cell-padding-top, 0px))) - var(--tt-table-cell-padding-bottom, var(--tt-table-style-cell-padding-bottom, var(--tt-table-default-cell-padding-bottom, 0px))) - var(--tt-table-cell-border-block-width, 0px)); overflow-y: clip;">'

describe('clipToRowHeight', () => {
  const editors: Editor[] = []

  afterEach(() => {
    editors.splice(0).forEach(editor => editor.destroy())
  })

  it('renders cells as before when it is off', () => {
    const editor = createEditor(false)

    editors.push(editor)

    expect(editor.getHTML()).toContain('<th><p>a</p></th><td><p>b</p></td>')
  })

  it('wraps the content of cells and headers when it is on', () => {
    const editor = createEditor(true)

    editors.push(editor)

    expect(editor.getHTML()).toContain(`<th>${wrapper}<p>a</p></div></th>`)
    expect(editor.getHTML()).toContain(`<td>${wrapper}<p>b</p></div></td>`)
  })

  it('renders the wrapper in the editor, with the content inside it', () => {
    const editor = createEditor(true)

    editors.push(editor)

    const cell = editor.view.dom.querySelector('td') as HTMLElement

    expect(cell.firstElementChild?.hasAttribute('data-tt-cell-content')).toBe(true)
    expect(cell.querySelector('[data-tt-cell-content] > p')?.textContent).toBe('b')
  })

  it('parses wrapped cells without the wrapper', () => {
    const wrapped = createEditor(true)
    const plain = createEditor(false)

    editors.push(wrapped, plain)

    plain.commands.setContent(wrapped.getHTML())

    expect(plain.getJSON()).toEqual(wrapped.getJSON())
    expect(plain.getHTML()).toContain('<th><p>a</p></th>')
  })

  it('keeps the content of a wrapped cell that is empty', () => {
    const editor = createEditor(
      true,
      `<table><tbody><tr><td><div data-tt-cell-content=""></div></td></tr></tbody></table>`,
    )

    editors.push(editor)

    expect(editor.state.doc.firstChild?.firstChild?.firstChild?.firstChild?.type.name).toBe(
      'paragraph',
    )
  })

  it('keeps content next to a wrapper, which the editor never writes', () => {
    const editor = createEditor(
      false,
      '<table><tbody><tr><td><div data-tt-cell-content=""><p>a</p></div><p>b</p></td></tr></tbody></table>',
    )

    editors.push(editor)

    expect(editor.state.doc.textContent).toBe('ab')
  })

  it('does not clip a cell that spans rows', () => {
    const editor = createEditor(
      true,
      '<table><tbody>' +
        '<tr data-tt-height-rule="exact" style="height: 40px"><td rowspan="2"><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>c</p></td></tr>' +
        '</tbody></table>',
    )

    editors.push(editor)

    expect(editor.getHTML()).toContain(
      '<td rowspan="2"><div data-tt-cell-content="" style="display: flow-root;"><p>a</p></div></td>',
    )
  })

  it('stops the height of an exact row at a table nested in it, when cells clip', () => {
    const nested =
      '<table><tbody><tr data-tt-height-rule="exact" style="height: 40px"><td>' +
      '<table><tbody><tr><td><p>inner</p></td></tr></tbody></table>' +
      '</td></tr></tbody></table>'
    const clipping = createEditor(true, nested)
    const plain = createEditor(false, nested)

    editors.push(clipping, plain)

    const innerRow = (editor: Editor) =>
      editor.view.dom.querySelector('table table tr') as HTMLElement

    expect(innerRow(clipping).getAttribute('style')).toBe('--tt-table-row-exact-height: initial;')
    expect(clipping.getHTML()).toContain('<tr style="--tt-table-row-exact-height: initial;"><td>')
    expect(innerRow(plain).hasAttribute('style')).toBe(false)
  })

  it('stops the height of an exact row at a nested table in generateHTML too', () => {
    const editor = createEditor(
      true,
      '<table><tbody><tr data-tt-height-rule="exact" style="height: 40px"><td>' +
        '<table><tbody><tr><td><p>inner</p></td></tr></tbody></table>' +
        '</td></tr></tbody></table>',
    )

    editors.push(editor)

    const html = generateHTML(editor.getJSON(), editor.extensionManager.extensions)

    expect(html).toContain('<tr style="--tt-table-row-exact-height: initial;"><td>')
  })
})
