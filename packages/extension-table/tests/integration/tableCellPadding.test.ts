import {
  Editor,
  Extension,
  DocumentExtension,
  ParagraphExtension,
  TextExtension,
} from '@tiptap/core'
import {
  CELL_PADDING_VALUES,
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from '@tiptap/extension-table'
import { NodeSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { normalizeCellPadding } from '../../src/cell/cellPadding.js'

const createEditor = (content: string, element?: HTMLElement) =>
  new Editor({
    element,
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

  it('parses pixel values with a sign or an exponent and renders them back', () => {
    editor = createEditor(
      table(
        '--tt-table-cell-padding-top: +4px; --tt-table-cell-padding-left: 1e2px; --tt-table-cell-padding-right: .5PX',
        '--tt-table-cell-padding-top: 1e300px',
      ),
    )

    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 4, right: 0.5, left: 100 })
    expect(firstCell(editor).attrs.padding).toEqual({ top: 1e300 })

    editor.commands.setContent(editor.getHTML())

    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 4, right: 0.5, left: 100 })
    expect(firstCell(editor).attrs.padding).toEqual({ top: 1e300 })
  })

  it('ignores values that are not a single CSS number in pixels', () => {
    editor = createEditor(
      table('--tt-table-cell-padding-top: 4.5.6px; --tt-table-cell-padding-left: 4px 2px'),
    )

    expect(tableNode(editor).attrs.cellPadding).toBeNull()
  })

  it('parses the declaration that wins when a side is set more than once', () => {
    editor = createEditor(
      table(
        '--tt-table-cell-padding-top: 4px; --tt-table-cell-padding-top: 12px',
        '--tt-table-cell-padding-top: 6px !important; --tt-table-cell-padding-top: 2px',
      ),
    )

    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 12 })
    expect(firstCell(editor).attrs.padding).toEqual({ top: 6 })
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

  it('changes the table padding side by side, and removes a side with null', () => {
    editor = createEditor(table('--tt-table-cell-padding-top: 4px'))
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableCellPadding({ left: 8 })).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 4, left: 8 })

    expect(editor.commands.setTableCellPadding({ top: null })).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toEqual({ left: 8 })
  })

  it.each([[{}], [{ top: -1 }], [{ top: Number.NaN, left: 'x' }]])(
    'keeps the table padding and returns false for %j',
    change => {
      editor = createEditor(table('--tt-table-cell-padding-top: 4px'))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.setTableCellPadding(change as never)).toBe(false)
      expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 4 })
    },
  )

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
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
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

    editor.chain().setTextSelection(IN_TABLE).setTableCellPadding({ top: null, left: 12 }).run()

    expect(property('--tt-table-cell-padding-top')).toBe('')
    expect(property('--tt-table-cell-padding-left')).toBe('12px')
  })

  it('passes the padding to a custom table view in HTMLAttributes', () => {
    const received: Record<string, any>[] = []

    class CustomTableView {
      dom: HTMLTableElement

      contentDOM: HTMLTableSectionElement

      constructor(
        _node: unknown,
        _cellMinWidth: number,
        _view: unknown,
        HTMLAttributes: Record<string, any>,
      ) {
        received.push(HTMLAttributes)
        this.dom = document.createElement('table')
        this.contentDOM = this.dom.appendChild(document.createElement('tbody'))
      }
    }

    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ View: CustomTableView as never }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(),
    })
    editor.chain().setTextSelection(IN_TABLE).setTableCellPadding({ top: 6 }).run()

    expect(received.at(-1)?.style).toContain('--tt-table-cell-padding-top: 6px')
  })

  it('passes the padding to a custom table view when it updates in place', () => {
    const received: Record<string, any>[] = []

    class CustomTableView {
      dom = document.createElement('table')

      contentDOM = this.dom.appendChild(document.createElement('tbody'))

      constructor(
        _node: unknown,
        _cellMinWidth: number,
        _view: unknown,
        _HTMLAttributes: unknown,
        private options: { renderHTMLAttributes: (node: unknown) => Record<string, any> },
      ) {}

      update(node: { type: unknown }) {
        received.push(this.options.renderHTMLAttributes(node))

        return true
      }
    }

    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ View: CustomTableView as never }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(),
    })
    editor.chain().setTextSelection(IN_TABLE).setTableCellPadding({ top: 6 }).run()

    expect(received.at(-1)?.style).toContain('--tt-table-cell-padding-top: 6px')
  })

  it('gives a custom table view the padding over an important one in HTMLAttributes.style', () => {
    const received: Record<string, any>[] = []

    class CustomTableView {
      dom: HTMLTableElement

      contentDOM: HTMLTableSectionElement

      constructor(
        _node: unknown,
        _cellMinWidth: number,
        _view: unknown,
        HTMLAttributes: Record<string, any>,
      ) {
        received.push(HTMLAttributes)
        this.dom = document.createElement('table')
        this.dom.style.cssText = HTMLAttributes.style ?? ''
        this.contentDOM = this.dom.appendChild(document.createElement('tbody'))
      }
    }

    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({
          View: CustomTableView as never,
          HTMLAttributes: {
            style:
              '--label: "a;--tt-table-cell-padding-top: 1px"; color: red; --tt-table-cell-padding-top: 8px !important',
          },
        }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(),
    })
    editor.chain().setTextSelection(IN_TABLE).setTableCellPadding({ top: 12 }).run()

    const { style } = editor.view.dom.querySelector('table')!

    expect(style.getPropertyValue('--tt-table-cell-padding-top')).toBe('12px')
    expect(style.color).toBe('red')
    expect(received.at(-1)?.style).toContain('--label: "a;--tt-table-cell-padding-top: 1px"')
    expect(received.at(-1)?.style).not.toContain('8px')
  })

  it('keeps HTMLAttributes.style next to the padding in TableView', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ resizable: true, HTMLAttributes: { style: 'color: red' } }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table('--tt-table-cell-padding-top: 4px'),
    })

    const { style } = element.querySelector('table')!

    expect(style.color).toBe('red')
    expect(style.getPropertyValue('--tt-table-cell-padding-top')).toBe('4px')
  })

  it('keeps the CSS cascade of HTMLAttributes.style in TableView', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({
          resizable: true,
          HTMLAttributes: { style: 'color: red !important; color: blue' },
        }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(),
    })

    expect(element.querySelector('table')!.style.color).toBe('red')
  })

  it('keeps the CSS cascade of HTMLAttributes.style next to padding and a node style', () => {
    const element = document.createElement('div')
    const StyledTable = Table.extend({
      addAttributes() {
        return { ...this.parent?.(), style: { default: null } }
      },
    })

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        StyledTable.configure({
          resizable: true,
          HTMLAttributes: { style: 'color: red !important; color: blue' },
        }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table('--tt-table-cell-padding-top: 4px'),
    })
    editor.commands.setTextSelection(IN_TABLE)

    const shown = () => element.querySelector('table')!.style

    expect(shown().color).toBe('red')

    editor.commands.updateAttributes('table', { style: 'color: green' })

    expect(shown().color).toBe('red')

    editor.commands.setTableCellPadding({ top: 8 })

    expect(shown().color).toBe('red')
    expect(shown().getPropertyValue('--tt-table-cell-padding-top')).toBe('8px')
  })

  it('shows the padding over an important one in HTMLAttributes.style, as getHTML() writes it', () => {
    const element = document.createElement('div')
    const override = '--tt-table-cell-padding-top: 8px !important'

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ resizable: true, HTMLAttributes: { style: override } }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: table(),
    })
    editor.commands.setTextSelection(IN_TABLE)
    const shown = () =>
      element.querySelector('table')!.style.getPropertyValue('--tt-table-cell-padding-top')

    expect(editor.commands.setTableCellPadding({ top: 12 })).toBe(true)
    expect(shown()).toBe('12px')
    expect(editor.getHTML()).toContain('--tt-table-cell-padding-top: 12px')
    expect(editor.getHTML()).not.toContain('8px')

    expect(editor.commands.setTableCellPadding(null)).toBe(true)
    expect(shown()).toBe('8px')
    expect(editor.getHTML()).toContain(override)
  })

  it('shows HTMLAttributes.style, the node style and the padding together, as getHTML() does', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({
          resizable: true,
          HTMLAttributes: { style: 'color: red; --tt-table-cell-padding-top: 8px' },
        }),
        TableRow,
        TableCell,
        TableHeader,
        // A global `style` attribute, which the table itself does not have.
        Extension.create({
          name: 'tableStyle',
          addGlobalAttributes: () => [
            {
              types: ['table'],
              attributes: {
                style: {
                  default: null,
                  parseHTML: element => element.getAttribute('style'),
                  renderHTML: attributes => (attributes.style ? { style: attributes.style } : {}),
                },
              },
            },
          ],
        }),
      ],
      content: table('background: blue'),
    })
    editor.commands.setTextSelection(IN_TABLE)

    const style = () => element.querySelector('table')!.style

    expect(style().color).toBe('red')
    expect(style().background).toContain('blue')
    expect(style().getPropertyValue('--tt-table-cell-padding-top')).toBe('8px')

    editor.commands.setTableCellPadding({ top: 12 })

    expect(style().color).toBe('red')
    expect(style().background).toContain('blue')
    expect(style().getPropertyValue('--tt-table-cell-padding-top')).toBe('12px')
  })

  it('sets the padding of a nested table and its cells, not of the table around it', () => {
    editor = createEditor(
      '<table><tbody><tr><td><table><tbody><tr><td><p>inner</p></td></tr></tbody></table></td>' +
        '<td><p>b</p></td></tr></tbody></table>',
    )

    let innerTextPos = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'inner') {
        innerTextPos = pos
      }
    })

    editor.chain().setTextSelection(innerTextPos).setTableCellPadding({ top: 4 }).run()
    editor.chain().setTextSelection(innerTextPos).setCellPadding({ left: 2 }).run()

    const outerCell = firstCell(editor)
    const innerTable = outerCell.firstChild!
    const innerCell = innerTable.firstChild!.firstChild!

    expect(tableNode(editor).attrs.cellPadding).toBeNull()
    expect(outerCell.attrs.padding).toBeNull()
    expect(innerTable.attrs.cellPadding).toEqual({ top: 4 })
    expect(innerCell.attrs.padding).toEqual({ left: 2 })
  })

  it('sets the padding of a selected table, also one nested in a cell', () => {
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
        '<table><tbody><tr><td><table><tbody><tr><td><p>inner</p></td></tr></tbody></table></td>' +
        '<td><p>b</p></td></tr></tbody></table>',
    })

    // The outer table at 0, its row at 1, its first cell at 2, the nested table at 3.
    editor.commands.setNodeSelection(3)

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect(editor.commands.setTableCellPadding({ top: 4 })).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toBeNull()
    expect(firstCell(editor).firstChild!.attrs.cellPadding).toEqual({ top: 4 })

    editor.commands.setNodeSelection(0)

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect(editor.commands.setTableCellPadding({ top: 2 })).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 2 })
  })

  it('reads the own padding, then a style, then the default, per side', () => {
    expect(CELL_PADDING_VALUES.top).toBe(
      'var(--tt-table-cell-padding-top, var(--tt-table-style-cell-padding-top, var(--tt-table-default-cell-padding-top, 0px)))',
    )
    expect(CELL_PADDING_VALUES.left).toContain('--tt-table-default-cell-padding-left')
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

describe('setCellPadding', () => {
  let editor: Editor | undefined

  // The first cell has its own top and left padding, the second none.
  const twoCells = () =>
    createEditor(table('', '--tt-table-cell-padding-top: 4px; --tt-table-cell-padding-left: 2px'))
  const paddings = (current: Editor) => {
    const found: unknown[] = []

    tableNode(current).firstChild!.forEach(cell => found.push(cell.attrs.padding))

    return found
  }
  const FIRST_CELL = 2
  const SECOND_CELL = 7

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('sets the given sides in each selected cell and keeps the others', () => {
    editor = twoCells()
    editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: SECOND_CELL })

    expect(editor.commands.setCellPadding({ left: 12 })).toBe(true)
    expect(paddings(editor)).toEqual([{ top: 4, left: 12 }, { left: 12 }])
    expect(editor.can().setCellPadding({ left: 12 })).toBe(false)
  })

  it('writes a tiny padding as HTML that reads back as the same padding', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setCellPadding({ top: 0.0000001, left: 3.14159 })).toBe(true)
    expect(editor.commands.setTableCellPadding({ right: 0.0000001 })).toBe(true)

    const json = editor.getJSON()
    const html = editor.getHTML()

    expect(html).not.toMatch(/\de-\d/)
    expect(paddings(editor)[0]).toEqual({ top: 0, left: 3.14 })
    expect(tableNode(editor).attrs.cellPadding).toEqual({ right: 0 })

    editor.commands.setContent(html)

    expect(editor.getJSON()).toEqual(json)
  })

  it('sets the padding of a cell that a node selection selects, in a chain', () => {
    editor = twoCells()

    expect(editor.chain().setNodeSelection(SECOND_CELL).setCellPadding({ left: 4 }).run()).toBe(
      true,
    )
    expect(paddings(editor)).toEqual([{ top: 4, left: 2 }, { left: 4 }])
  })

  it('removes a side with null, and the padding when no side is left', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.setCellPadding({ left: null })
    expect(paddings(editor)).toEqual([{ top: 4 }, null])

    editor.commands.setCellPadding({ top: null })
    expect(paddings(editor)).toEqual([null, null])
  })

  it('removes the own padding of the selected cells with null', () => {
    editor = twoCells()
    editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: SECOND_CELL })
    editor.commands.setCellPadding({ bottom: 8 })

    expect(editor.commands.setCellPadding(null)).toBe(true)
    expect(paddings(editor)).toEqual([null, null])
    expect(editor.can().setCellPadding(null)).toBe(false)
  })

  it('keeps a valid side and ignores an invalid one', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setCellPadding({ left: -1 })).toBe(false)
    expect(paddings(editor)[0]).toEqual({ top: 4, left: 2 })

    expect(editor.commands.setCellPadding({ left: -1, bottom: 6 })).toBe(true)
    expect(paddings(editor)[0]).toEqual({ top: 4, bottom: 6, left: 2 })
  })

  it('ignores a side too large to store and keeps the previous padding', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setCellPadding({ top: Number.MAX_VALUE })).toBe(false)
    expect(paddings(editor)[0]).toEqual({ top: 4, left: 2 })

    editor.commands.setTableCellPadding({ top: 3 })

    expect(editor.commands.setTableCellPadding({ top: Number.MAX_VALUE })).toBe(false)
    expect(tableNode(editor).attrs.cellPadding).toEqual({ top: 3 })
  })

  it('sets the padding of a header cell too', () => {
    editor = createEditor('<table><tbody><tr><th><p>a</p></th></tr></tbody></table>')
    editor.commands.setTextSelection(4)

    expect(editor.commands.setCellPadding({ top: 3 })).toBe(true)
    expect(editor.getHTML()).toContain('<th style="--tt-table-cell-padding-top: 3px;">')
  })

  it('returns false outside a table, and keeps cell padding when the table padding changes', () => {
    editor = twoCells()
    editor.commands.setTextSelection(AFTER_TABLE)

    expect(editor.can().setCellPadding({ top: 1 })).toBe(false)

    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.setTableCellPadding({ top: 20 })

    expect(paddings(editor)[0]).toEqual({ top: 4, left: 2 })
  })

  it('removes a stored value with nothing valid in it with null, and keeps it otherwise', () => {
    editor = createEditor(table())

    const store = (pos: number, name: string) =>
      editor!.view.dispatch(editor!.state.tr.setNodeAttribute(pos, name, 'junk'))

    // The table at 0 and its first cell at 2.
    store(0, 'cellPadding')
    store(2, 'padding')
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableCellPadding({ top: -1 })).toBe(false)
    expect(editor.commands.setCellPadding({ top: -1 })).toBe(false)
    expect(tableNode(editor).attrs.cellPadding).toBe('junk')
    expect(firstCell(editor).attrs.padding).toBe('junk')

    expect(editor.commands.setTableCellPadding(null)).toBe(true)
    expect(editor.commands.setCellPadding(null)).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toBeNull()
    expect(firstCell(editor).attrs.padding).toBeNull()
  })
})
