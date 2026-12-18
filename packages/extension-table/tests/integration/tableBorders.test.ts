import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import {
  CELL_BORDER_VALUES,
  CELL_EDGE_ATTRIBUTE,
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from '@tiptap/extension-table'
import { EditorState, NodeSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { cellEdges } from '../../src/table/utilities/cellEdges.js'

const createEditor = (content: string, element?: HTMLElement, resizable = false) =>
  new Editor({
    element,
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Table.configure({ resizable }),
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
const cellBorders = (editor: Editor) => {
  const found: unknown[] = []

  tableNode(editor).firstChild!.forEach(cell => found.push(cell.attrs.borders))

  return found
}

const IN_TABLE = 4
const AFTER_TABLE = 15
const FIRST_CELL = 2
const SECOND_CELL = 7

let editor: Editor | undefined

afterEach(() => {
  editor?.destroy()
  editor = undefined
  document.body.innerHTML = ''
})

describe('table and cell borders', () => {
  it('has none by default and renders as before', () => {
    editor = createEditor(table())

    expect(tableNode(editor).attrs.borders).toBeNull()
    expect(cellBorders(editor)).toEqual([null, null])
    expect(editor.getHTML()).not.toContain('border')
  })

  it('parses the borders from their custom properties and renders them back', () => {
    editor = createEditor(
      table(
        '--tt-table-border-top: 2px solid #000; --tt-table-border-inside-h: 1px dotted rgb(0, 0, 0)',
        '--tt-table-cell-border-start: 3px double red; --tt-table-cell-padding-top: 4px',
      ),
    )

    expect(tableNode(editor).attrs.borders).toEqual({
      top: '2px solid #000',
      insideH: '1px dotted rgb(0, 0, 0)',
    })
    expect(cellBorders(editor)[0]).toEqual({ start: '3px double red' })

    const html = editor.getHTML()

    expect(html).toContain(
      '--tt-table-border-top: 2px solid #000; --tt-table-border-inside-h: 1px dotted rgb(0, 0, 0)',
    )
    expect(html).toContain(
      '<td style="--tt-table-cell-padding-top: 4px; --tt-table-cell-border-start: 3px double red;">',
    )

    editor.commands.setContent(html)

    expect(tableNode(editor).attrs.borders).toEqual({
      top: '2px solid #000',
      insideH: '1px dotted rgb(0, 0, 0)',
    })
    expect(cellBorders(editor)[0]).toEqual({ start: '3px double red' })
  })

  it('takes an empty declaration that wins as no border, and round-trips it', () => {
    editor = createEditor(
      table(
        '--tt-table-border-top: 1px solid red; --tt-table-border-top: ',
        '--tt-table-cell-border-start: 1px solid red; --tt-table-cell-border-start:; --tt-table-cell-border-end: 1px solid blue',
      ),
    )

    expect(tableNode(editor).attrs.borders).toBeNull()
    expect(cellBorders(editor)[0]).toEqual({ end: '1px solid blue' })

    const json = editor.getJSON()

    editor.commands.setContent(editor.getHTML())

    expect(editor.getJSON()).toEqual(json)
  })

  it('parses the declaration that wins when a side is set more than once', () => {
    editor = createEditor(
      table(
        '--tt-table-border-top: 1px solid red; --tt-table-border-top: 2px dashed blue',
        '--tt-table-cell-border-start: 3px double red !important; --tt-table-cell-border-start: 1px solid',
      ),
    )

    expect(tableNode(editor).attrs.borders).toEqual({ top: '2px dashed blue' })
    expect(cellBorders(editor)[0]).toEqual({ start: '3px double red' })
  })

  it('does not take a cell property for a table property', () => {
    editor = createEditor(table('--tt-table-cell-border-top: 1px solid red'))

    expect(tableNode(editor).attrs.borders).toBeNull()
  })

  it('drops a value that could end the declaration', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableBorders({ top: '1px solid red; color: red' })).toBe(false)
    expect(editor.commands.setTableBorders({ top: '1px solid red', bottom: '"x"' })).toBe(true)
    expect(tableNode(editor).attrs.borders).toEqual({ top: '1px solid red' })
  })

  it('keeps a side when the new value is not a border, and takes modern colors', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.setCellBorders({ top: '1px solid red' })

    expect(editor.commands.setCellBorders({ top: 'banana' })).toBe(false)
    expect(editor.commands.setTableBorders({ top: '1px solid banana' })).toBe(false)
    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid red' })

    expect(editor.commands.setCellBorders({ top: '2px dashed oklch(70% 0.1 200)' })).toBe(true)
    expect(cellBorders(editor)[0]).toEqual({ top: '2px dashed oklch(70% 0.1 200)' })
  })

  it('keeps the previous border when a color function misses channels', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.setCellBorders({ top: '1px solid red' })

    expect(editor.commands.setCellBorders({ top: '1px solid rgb(0 0)' })).toBe(false)
    expect(editor.commands.setCellBorders({ top: '1px solid rgb(255)' })).toBe(false)
    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid red' })
  })

  it('keeps the previous border for a var() without a custom property name', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.setCellBorders({ top: '1px solid red' })

    expect(editor.commands.setCellBorders({ top: '1px solid var(accent)' })).toBe(false)
    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid red' })

    expect(editor.commands.setCellBorders({ top: '1px solid var(--accent)' })).toBe(true)
    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid var(--accent)' })
  })

  it('drops a value with an unbalanced parenthesis, which would swallow what follows', () => {
    // A browser reads the rest of the style into the value of the top border, as does the
    // editor, so the bottom border is gone too.
    editor = createEditor(
      table('--tt-table-border-top: 1px solid rgb(0; --tt-table-border-bottom: 1px solid red'),
    )

    expect(tableNode(editor).attrs.borders).toBeNull()

    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableBorders({ top: '1px solid rgb(0' })).toBe(false)
    expect(editor.commands.setTableBorders({ top: '1px solid rgb(0, 0, 0))' })).toBe(false)
  })

  it('shows the table borders on a resizable table, and after a change, through TableView', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = createEditor(
      table('--tt-table-border-top: 1px solid red; --tt-table-cell-padding-top: 4px'),
      element,
      true,
    )

    const property = (name: string) => element.querySelector('table')!.style.getPropertyValue(name)

    expect(element.querySelector('.tableWrapper > table')).not.toBeNull()
    expect(property('--tt-table-border-top')).toBe('1px solid red')
    expect(property('--tt-table-cell-padding-top')).toBe('4px')

    editor.chain().setTextSelection(IN_TABLE).setTableBorders({ top: null, insideV: 'none' }).run()

    expect(property('--tt-table-border-top')).toBe('')
    expect(property('--tt-table-border-inside-v')).toBe('none')
  })

  it('passes the borders and the padding to a custom table view in HTMLAttributes', () => {
    const received: Record<string, any>[] = []

    class CustomTableView {
      dom = document.createElement('table')

      contentDOM = this.dom.appendChild(document.createElement('tbody'))

      constructor(_node: unknown, _cellMinWidth: number, _view: unknown, attributes: object) {
        received.push(attributes)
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
      content: table('--tt-table-cell-padding-top: 4px'),
    })
    editor.chain().setTextSelection(IN_TABLE).setTableBorders({ top: '1px solid red' }).run()

    expect(received.at(-1)?.style).toContain('--tt-table-cell-padding-top: 4px')
    expect(received.at(-1)?.style).toContain('--tt-table-border-top: 1px solid red')
  })
})

describe('setTableBorders', () => {
  it('shows the borders over an important one in HTMLAttributes.style, as getHTML() writes it', () => {
    const element = document.createElement('div')
    const override = '--tt-table-border-top: 1px solid red !important'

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
      element.querySelector('table')!.style.getPropertyValue('--tt-table-border-top')

    expect(editor.commands.setTableBorders({ top: '2px solid blue' })).toBe(true)
    expect(shown()).toBe('2px solid blue')
    expect(editor.getHTML()).toContain('--tt-table-border-top: 2px solid blue')

    expect(editor.commands.setTableBorders(null)).toBe(true)
    expect(shown()).toBe('1px solid red')
  })

  it('sets the borders of the table around the selection, and removes them', () => {
    editor = createEditor(table())
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableBorders({ top: '1px solid #000', insideV: 'none' })).toBe(true)
    expect(tableNode(editor).attrs.borders).toEqual({ top: '1px solid #000', insideV: 'none' })
    expect(editor.can().setTableBorders({ top: '1px solid #000', insideV: 'none' })).toBe(false)

    expect(editor.commands.setTableBorders(null)).toBe(true)
    expect(tableNode(editor).attrs.borders).toBeNull()
  })

  it('changes the table borders side by side, and removes a side with null', () => {
    editor = createEditor(table('--tt-table-border-top: 1px solid red'))
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableBorders({ bottom: '2px solid #000' })).toBe(true)
    expect(tableNode(editor).attrs.borders).toEqual({
      top: '1px solid red',
      bottom: '2px solid #000',
    })

    expect(editor.commands.setTableBorders({ top: null })).toBe(true)
    expect(tableNode(editor).attrs.borders).toEqual({ bottom: '2px solid #000' })
  })

  it.each([[{}], [{ top: '1px; color: red' }], [{ top: 3 }]])(
    'keeps the table borders and returns false for %j',
    change => {
      editor = createEditor(table('--tt-table-border-top: 1px solid red'))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.setTableBorders(change as never)).toBe(false)
      expect(tableNode(editor).attrs.borders).toEqual({ top: '1px solid red' })
    },
  )

  it('returns false outside a table, and keeps the borders of cells', () => {
    editor = createEditor(table('', '--tt-table-cell-border-top: 1px solid red'))
    editor.commands.setTextSelection(AFTER_TABLE)

    expect(editor.can().setTableBorders({ top: '1px solid #000' })).toBe(false)

    editor.commands.setTextSelection(IN_TABLE)
    editor.commands.setTableBorders({ top: '2px solid #000' })

    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid red' })
  })

  it('sets the borders of a selected table, also one nested in a cell', () => {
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
    expect(editor.commands.setTableBorders({ top: '2px solid #000' })).toBe(true)
    expect(tableNode(editor).attrs.borders).toBeNull()
    expect(editor.state.doc.nodeAt(3)!.attrs.borders).toEqual({ top: '2px solid #000' })

    editor.commands.setNodeSelection(0)

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect(editor.commands.setTableBorders({ top: '1px solid #000' })).toBe(true)
    expect(tableNode(editor).attrs.borders).toEqual({ top: '1px solid #000' })
    expect(editor.state.doc.nodeAt(3)!.attrs.borders).toEqual({ top: '2px solid #000' })
  })

  it('finds no table for a selection of the whole document, which starts before the table', () => {
    editor = createEditor(table())
    editor.commands.selectAll()

    expect(editor.commands.setTableBorders({ top: '2px solid #000' })).toBe(false)
    expect(editor.commands.setTableCellPadding({ top: 4 })).toBe(false)
    expect(tableNode(editor).attrs.borders).toBeNull()
  })
})

describe('setCellBorders', () => {
  const twoCells = () =>
    createEditor(
      table('', '--tt-table-cell-border-top: 1px solid red; --tt-table-cell-border-end: none'),
    )

  it('sets the given sides in each selected cell and keeps the others', () => {
    editor = twoCells()
    editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: SECOND_CELL })

    expect(editor.commands.setCellBorders({ bottom: '2px solid #000' })).toBe(true)
    expect(cellBorders(editor)).toEqual([
      { top: '1px solid red', bottom: '2px solid #000', end: 'none' },
      { bottom: '2px solid #000' },
    ])
    expect(editor.can().setCellBorders({ bottom: '2px solid #000' })).toBe(false)
  })

  it('removes a side with null, and all own borders with null', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    editor.commands.setCellBorders({ top: null })
    expect(cellBorders(editor)).toEqual([{ end: 'none' }, null])

    expect(editor.commands.setCellBorders(null)).toBe(true)
    expect(cellBorders(editor)).toEqual([null, null])
    expect(editor.can().setCellBorders(null)).toBe(false)
  })

  it('returns false outside a table', () => {
    editor = twoCells()
    editor.commands.setTextSelection(AFTER_TABLE)

    expect(editor.can().setCellBorders({ top: '1px solid #000' })).toBe(false)
  })

  it('sets the borders and padding of a cell that a node selection selects, in a chain', () => {
    editor = twoCells()

    expect(
      editor
        .chain()
        .setNodeSelection(SECOND_CELL)
        .setCellBorders({ top: '1px solid #000' })
        .setCellPadding({ left: 4 })
        .run(),
    ).toBe(true)
    expect(cellBorders(editor)[1]).toEqual({ top: '1px solid #000' })
    expect(tableNode(editor).firstChild!.child(1).attrs.padding).toEqual({ left: 4 })
  })

  it('takes a width with multiplication in calc()', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setCellBorders({ top: 'calc(2px*0.5) solid red' })).toBe(true)
    expect(cellBorders(editor)[0]).toEqual({ top: 'calc(2px*0.5) solid red', end: 'none' })
  })

  it('keeps a side when its new value opens a comment', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setCellBorders({ top: '1px solid red /*' })).toBe(false)
    expect(editor.commands.setCellBorders({ top: 'calc(2px/*x*/) solid red' })).toBe(false)
    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid red', end: 'none' })
  })

  it('keeps a side when its new value is invalid', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setCellBorders({ top: '1px solid rgb(0' })).toBe(false)
    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid red', end: 'none' })
  })

  it('keeps a side when the color function of its new value is malformed', () => {
    editor = twoCells()
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().setCellBorders({ top: '1px solid rgb(banana)' })).toBe(false)
    expect(editor.commands.setCellBorders({ top: '1px solid rgb(banana)' })).toBe(false)
    expect(editor.commands.setCellBorders({ top: 'calc(banana) solid red' })).toBe(false)
    expect(cellBorders(editor)[0]).toEqual({ top: '1px solid red', end: 'none' })
  })
})

describe('a value stored in another form', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  // As JSON saved elsewhere can have it: the sides in another order, extra spaces.
  const store = (current: Editor, pos: number, name: string, value: unknown) =>
    current.commands.command(({ tr }) => {
      tr.setNodeAttribute(pos, name, value)

      return true
    })

  it('is no change for the table commands', () => {
    editor = createEditor(table())
    store(editor, 0, 'cellPadding', { left: 4, top: 2 })
    store(editor, 0, 'borders', { insideH: '1px  solid red', top: '2px solid' })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().setTableCellPadding({ top: 2, left: 4 })).toBe(false)
    expect(editor.can().setTableBorders({ top: '2px solid' })).toBe(false)
  })

  it('is no change for the cell commands', () => {
    editor = createEditor(table())
    store(editor, FIRST_CELL, 'padding', { left: 4, top: 2 })
    store(editor, FIRST_CELL, 'borders', { start: '1px  solid', top: '2px solid' })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.can().setCellPadding({ top: 2, left: 4 })).toBe(false)
    expect(editor.can().setCellBorders({ top: '2px solid' })).toBe(false)
  })

  it('is removed by the table commands with null when nothing valid is in it', () => {
    editor = createEditor(table())
    store(editor, 0, 'cellPadding', 'junk')
    store(editor, 0, 'borders', { top: 'red;' })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableCellPadding(null)).toBe(true)
    expect(editor.commands.setTableBorders(null)).toBe(true)
    expect(tableNode(editor).attrs.cellPadding).toBeNull()
    expect(tableNode(editor).attrs.borders).toBeNull()
    expect(editor.can().setTableBorders(null)).toBe(false)
  })

  it('is removed by the cell commands with null when nothing valid is in it', () => {
    editor = createEditor(table())
    store(editor, FIRST_CELL, 'padding', 'junk')
    store(editor, FIRST_CELL, 'borders', { top: 'red;' })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setCellPadding(null)).toBe(true)
    expect(editor.commands.setCellBorders(null)).toBe(true)
    expect(tableNode(editor).firstChild!.firstChild!.attrs.padding).toBeNull()
    expect(cellBorders(editor)).toEqual([null, null])
    expect(editor.can().setCellBorders(null)).toBe(false)
  })

  it('is kept by a change with nothing valid in it', () => {
    editor = createEditor(table())
    store(editor, 0, 'cellPadding', 'junk')
    store(editor, 0, 'borders', { top: 'red;' })
    store(editor, FIRST_CELL, 'padding', 'junk')
    store(editor, FIRST_CELL, 'borders', { top: 'red;' })
    editor.commands.setTextSelection(IN_TABLE)

    expect(editor.commands.setTableCellPadding({ top: -1 })).toBe(false)
    expect(editor.commands.setTableBorders({ top: 'banana' })).toBe(false)
    expect(editor.commands.setCellPadding({})).toBe(false)
    expect(editor.commands.setCellBorders({ top: 'banana' })).toBe(false)
    expect(tableNode(editor).attrs.cellPadding).toBe('junk')
    expect(tableNode(editor).attrs.borders).toEqual({ top: 'red;' })
    expect(tableNode(editor).firstChild!.firstChild!.attrs.padding).toBe('junk')
    expect(cellBorders(editor)[0]).toEqual({ top: 'red;' })
  })
})

describe('CELL_BORDER_VALUES', () => {
  it('reads the cell, the table, a style, then the default, per side', () => {
    expect(CELL_BORDER_VALUES.top.edge).toBe(
      'var(--tt-table-cell-border-top, var(--tt-table-border-top, var(--tt-table-style-cell-border-top, var(--tt-table-default-cell-border-top, none))))',
    )
    expect(CELL_BORDER_VALUES.bottom.inside).toContain('--tt-table-border-inside-h')
    expect(CELL_BORDER_VALUES.start.inside).toContain('--tt-table-border-inside-v')
    expect(CELL_BORDER_VALUES.end.edge).toContain('--tt-table-border-end')
  })
})

describe('cell edges', () => {
  const edgesOf = (root: ParentNode) =>
    Array.from(root.querySelectorAll(':scope > tbody > tr')).map(row =>
      Array.from(row.children).map(cell => cell.getAttribute(CELL_EDGE_ATTRIBUTE)),
    )

  const mount = (content: string) => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = createEditor(content, element)

    return element.querySelector('table')!
  }

  it('marks the sides of each cell on the edge of a 3 by 3 table', () => {
    const row = '<tr><td><p>x</p></td><td><p>x</p></td><td><p>x</p></td></tr>'

    expect(edgesOf(mount(`<table><tbody>${row}${row}${row}</tbody></table>`))).toEqual([
      ['top start', 'top', 'top end'],
      ['start', null, 'end'],
      ['bottom start', 'bottom', 'bottom end'],
    ])
  })

  it('counts the rows and columns a cell spans', () => {
    // A cell spanning two rows on the left, one spanning two columns at the bottom right.
    const element = mount(
      '<table><tbody>' +
        '<tr><td rowspan="2"><p>a</p></td><td><p>b</p></td><td><p>c</p></td></tr>' +
        '<tr><td colspan="2"><p>d</p></td></tr>' +
        '<tr><td><p>e</p></td><td><p>f</p></td><td><p>g</p></td></tr>' +
        '</tbody></table>',
    )

    expect(edgesOf(element)).toEqual([
      ['top start', 'top', 'top end'],
      ['end'],
      ['bottom start', 'bottom', 'bottom end'],
    ])
  })

  it('marks a cell spanning the whole table on all sides', () => {
    const element = mount(
      '<table><tbody>' +
        '<tr><td colspan="2" rowspan="2"><p>a</p></td></tr><tr></tr>' +
        '</tbody></table>',
    )

    expect(element.querySelector('td')!.getAttribute(CELL_EDGE_ATTRIBUTE)).toBe(
      'top bottom start end',
    )
  })

  it('marks a nested table on its own edges, inside a cell that is not on an edge', () => {
    const row = '<tr><td><p>x</p></td><td><p>x</p></td><td><p>x</p></td></tr>'
    const nested = '<table><tbody><tr><td><p>n</p></td><td><p>n</p></td></tr></tbody></table>'
    const outer = mount(
      `<table><tbody>${row}<tr><td><p>x</p></td><td>${nested}</td><td><p>x</p></td></tr>${row}</tbody></table>`,
    )
    const inner = outer.querySelector('td table')!

    expect(edgesOf(outer)[1][1]).toBeNull()
    expect(edgesOf(inner)).toEqual([['top bottom start', 'top bottom end']])
  })

  it('updates the marks when a row is added', () => {
    mount('<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr></tbody></table>')

    editor!.chain().setTextSelection(3).addRowAfter().run()

    expect(edgesOf(editor!.view.dom.querySelector('table')!)).toEqual([
      ['top start', 'top end'],
      ['bottom start', 'bottom end'],
    ])
  })

  it('marks the first cell of a row as start in a right-to-left document too', () => {
    // `start` and `end` are logical, and the stylesheet draws them with
    // `border-inline-start` and `border-inline-end`, so the first cell's border is on the right.
    document.body.dir = 'rtl'

    const element = mount(
      '<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr></tbody></table>',
    )

    expect(edgesOf(element)).toEqual([['top bottom start', 'top bottom end']])
    document.body.dir = ''
  })

  it('marks a cell merged from the last column on the end', () => {
    const row = '<tr><td><p>x</p></td><td><p>x</p></td></tr>'

    mount(`<table><tbody>${row}${row}${row}</tbody></table>`)

    // The second cells of the first two rows.
    editor!.commands.setCellSelection({ anchorCell: 7, headCell: 19 })
    editor!.commands.mergeCells()

    expect(edgesOf(editor!.view.dom.querySelector('table')!)).toEqual([
      ['top start', 'top end'],
      ['start'],
      ['bottom start', 'bottom end'],
    ])
  })

  it('stays out of getHTML()', () => {
    mount('<table><tbody><tr><td><p>a</p></td></tr></tbody></table>')

    expect(editor!.getHTML()).not.toContain(CELL_EDGE_ATTRIBUTE)
  })
})

describe('cell edges after a change', () => {
  const twoTables =
    '<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr></tbody></table>' +
    '<table><tbody><tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table>' +
    '<p>after</p>'

  // The plugin on a state of its own, without an editor view.
  const createState = (content: string) => {
    const source = createEditor(content)
    const plugin = cellEdges()
    const state = EditorState.create({ doc: source.state.doc, plugins: [plugin] })

    source.destroy()

    return { state, marks: (current: EditorState) => plugin.getState(current)!.find() }
  }

  const textPos = (state: EditorState, text: string) => {
    let found = -1

    state.doc.descendants((node, pos) => {
      if (node.isText && node.text === text) {
        found = pos
      }
    })

    return found
  }

  it('marks nothing again for a change outside the tables', () => {
    const { state, marks } = createState(twoTables)
    const next = state.apply(state.tr.insertText('x', textPos(state, 'after')))

    // `find()` copies the decorations, their type is the one the plugin created.
    expect(marks(next)).toHaveLength(4)
    marks(next).forEach((mark, index) => expect(mark.type).toBe(marks(state)[index].type))
  })

  it('marks again a table whose cell spans changed by an attribute step', () => {
    const { state, marks } = createState(
      '<table><tbody><tr><td colspan="2"><p>a</p></td></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table>',
    )
    // The table is uneven until `fixTables` repairs it, which this state does not have.
    const next = state.apply(state.tr.setNodeAttribute(textPos(state, 'a') - 2, 'colspan', 1))
    const fresh = EditorState.create({ doc: next.doc, plugins: next.plugins })
    const attrsOf = (current: EditorState) =>
      marks(current).map(mark => [mark.from, (mark as { type: { attrs: object } }).type.attrs])

    expect(attrsOf(next)).toEqual(attrsOf(fresh))
  })

  it('marks nothing for an attribute step whose node a later step deletes', () => {
    const { state, marks } = createState('<table><tbody><tr><td><p>a</p></td></tr></tbody></table>')
    // The table is the last node, so the deleted cell maps to the end of the new document.
    const tr = state.tr
      .setNodeAttribute(textPos(state, 'a') - 2, 'colspan', 1)
      .delete(0, state.doc.content.size)

    expect(() => marks(state.apply(tr))).not.toThrow()
  })

  it('marks only the table a change is in again', () => {
    const { state, marks } = createState(twoTables)
    const next = state.apply(state.tr.insertText('x', textPos(state, 'c')))
    const [a, b, c, d] = marks(next)

    expect(a.type).toBe(marks(state)[0].type)
    expect(b.type).toBe(marks(state)[1].type)
    expect(c.type).not.toBe(marks(state)[2].type)
    expect(d.type).not.toBe(marks(state)[3].type)
    expect(marks(next).map(mark => (mark as { type: { attrs: object } }).type.attrs)).toEqual([
      { [CELL_EDGE_ATTRIBUTE]: 'top bottom start' },
      { [CELL_EDGE_ATTRIBUTE]: 'top bottom end' },
      { [CELL_EDGE_ATTRIBUTE]: 'top bottom start' },
      { [CELL_EDGE_ATTRIBUTE]: 'top bottom end' },
    ])
  })
})
