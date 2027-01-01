import { Editor } from '@tiptap/core'
import Blockquote from '@tiptap/extension-blockquote'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import HorizontalRule from '@tiptap/extension-horizontal-rule'
import { ListKit } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { CellSelection } from '@tiptap/pm/tables'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const getCells = (editor: Editor) => {
  const cells: { pos: number; list: boolean }[] = []

  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === 'tableCell') {
      cells.push({
        pos,
        list: node.childCount === 1 && node.firstChild?.type.name === 'bulletList',
      })
    }
  })

  return cells
}

const getSelectedCells = (editor: Editor) => {
  const { selection } = editor.state

  if (!(selection instanceof CellSelection)) {
    return null
  }

  return [selection.$anchorCell, selection.$headCell].map(({ pos }) =>
    getCells(editor).findIndex(cell => cell.pos === pos),
  )
}

describe('toggleList with selected table cells', () => {
  let editor: Editor

  const select = (anchor: number, head: number) => {
    const cells = getCells(editor)

    editor.commands.setCellSelection({ anchorCell: cells[anchor].pos, headCell: cells[head].pos })
  }

  const createEditor = (cells: string[], wrap = (table: string) => table) => {
    editor = new Editor({
      extensions: [
        Blockquote,
        Document,
        Heading,
        HorizontalRule,
        Paragraph,
        Text,
        ListKit,
        TableKit,
      ],
      content: wrap(`<table><tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr></table>`),
    })
  }

  afterEach(() => {
    editor.destroy()
  })

  it.each([
    [0, 1],
    [1, 0],
  ])('toggles every selected cell and keeps the selection (%i to %i)', (anchor, head) => {
    createEditor(['a', 'b', 'c'])
    select(anchor, head)

    expect(editor.commands.toggleBulletList()).toBe(true)
    expect(getCells(editor).map(cell => cell.list)).toEqual([true, true, false])
    expect(getSelectedCells(editor)).toEqual([anchor, head])

    expect(editor.commands.toggleBulletList()).toBe(true)
    expect(getCells(editor).map(cell => cell.list)).toEqual([false, false, false])
    expect(getSelectedCells(editor)).toEqual([anchor, head])
  })

  it.each([
    ['blockquote', (table: string) => `<blockquote>${table}</blockquote>`],
    ['list item', (table: string) => `<ul><li><p>x</p>${table}</li></ul>`],
  ])('toggles every selected cell of a table inside a %s', (_name, wrap) => {
    createEditor(['<h2>a</h2>', '<h2>b</h2>'], wrap)
    select(0, 1)

    expect(editor.commands.toggleBulletList()).toBe(true)
    expect(getCells(editor).map(cell => cell.list)).toEqual([true, true])
    expect(getSelectedCells(editor)).toEqual([0, 1])
  })

  it('gives mixed cells the new state of the head cell', () => {
    createEditor(['<ul><li>a</li></ul>', 'b'])
    select(0, 1)

    editor.commands.toggleBulletList()

    expect(getCells(editor).map(cell => cell.list)).toEqual([true, true])
  })

  it('turns the whole content of a cell into a list', () => {
    createEditor(['<ul><li>a</li></ul><p>b</p>', '<p>c</p><hr>'])
    select(0, 1)

    editor.commands.toggleBulletList()

    expect(editor.state.doc.firstChild?.firstChild?.toString()).toBe(
      'tableRow(' +
        'tableCell(bulletList(listItem(paragraph("a")), listItem(paragraph("b")))), ' +
        'tableCell(bulletList(listItem(paragraph("c"), horizontalRule))))',
    )
  })
})
