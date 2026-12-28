import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import HorizontalRule from '@tiptap/extension-horizontal-rule'
import { ListKit } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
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

describe('toggleList with selected table cells', () => {
  let editor: Editor

  const select = (anchor: number, head: number) => {
    const cells = getCells(editor)

    editor.commands.setCellSelection({ anchorCell: cells[anchor].pos, headCell: cells[head].pos })
  }

  const createEditor = (cells: string[]) => {
    editor = new Editor({
      extensions: [Document, HorizontalRule, Paragraph, Text, ListKit, TableKit],
      content: `<table><tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr></table>`,
    })
  }

  afterEach(() => {
    editor.destroy()
  })

  it('toggles every selected cell and keeps the selection', () => {
    createEditor(['a', 'b', 'c'])
    select(0, 1)

    expect(editor.commands.toggleBulletList()).toBe(true)
    expect(getCells(editor).map(cell => cell.list)).toEqual([true, true, false])

    expect(editor.commands.toggleBulletList()).toBe(true)
    expect(getCells(editor).map(cell => cell.list)).toEqual([false, false, false])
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
