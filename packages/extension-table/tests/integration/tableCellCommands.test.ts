import {
  Editor,
  Mark,
  Node,
  DocumentExtension,
  ParagraphExtension,
  TextExtension,
} from '@tiptap/core'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { UndoRedo } from '@tiptap/extensions'
import { GapCursor } from '@tiptap/pm/gapcursor'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<p>before</p><table><tbody>' +
  '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
  '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
  '</tbody></table>'

const createEditor = (html = content) =>
  new Editor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Table,
      TableRow,
      TableCell,
      TableHeader,
      UndoRedo,
    ],
    content: html,
  })

const cells = (editor: Editor) => {
  const found: Array<{ text: string; align: unknown; colwidth: unknown }> = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
      found.push({ text: node.textContent, align: node.attrs.align, colwidth: node.attrs.colwidth })
    }
  })

  return found
}

// Positions in `content`: inside the cell with the text `a`, and the cells `a` and `d`.
const IN_FIRST_CELL = 12
const FIRST_CELL = 10
const SECOND_ROW_FIRST_CELL = 22
const LAST_CELL = 27

describe('cell commands', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  describe('setCellAttributes', () => {
    it('sets several attributes on the cell around the cursor', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.commands.setCellAttributes({ align: 'right', colwidth: [80] })).toBe(true)
      expect(cells(editor)[0]).toEqual({ text: 'a', align: 'right', colwidth: [80] })
      expect(cells(editor)[1]).toEqual({ text: 'b', align: null, colwidth: null })
    })

    it('sets them on every cell of a cell selection', () => {
      editor = createEditor()
      editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: LAST_CELL })

      editor.commands.setCellAttributes({ align: 'center' })

      expect(cells(editor).map(cell => cell.align)).toEqual([
        'center',
        'center',
        'center',
        'center',
      ])
    })

    it('returns false when nothing changes or outside a table', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.can().setCellAttributes({ align: null })).toBe(false)
      expect(editor.can().setCellAttributes({ misspelled: 'right' })).toBe(false)

      editor.commands.setTextSelection(2)

      expect(editor.can().setCellAttributes({ align: 'right' })).toBe(false)
    })

    it('compares values by content, and treats undefined as null', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)
      editor.commands.setCellAttributes({ colwidth: [80] })

      expect(editor.can().setCellAttributes({ colwidth: [80] })).toBe(false)
      expect(editor.can().setCellAttributes({ align: undefined })).toBe(false)
      expect(editor.can().setCellAttributes({ colwidth: [90] })).toBe(true)
    })

    it('resets colspan and rowspan to 1 for null', () => {
      editor = createEditor(
        '<table><tbody>' +
          '<tr><td colspan="2" rowspan="2"><p>a</p></td><td><p>b</p></td></tr>' +
          '<tr><td><p>c</p></td></tr>' +
          '</tbody></table>',
      )
      editor.commands.setTextSelection(3)

      expect(editor.commands.setCellAttributes({ colspan: null, rowspan: undefined })).toBe(true)

      const firstCell = editor.state.doc.firstChild?.firstChild?.firstChild

      expect(firstCell?.attrs).toMatchObject({ colspan: 1, rowspan: 1 })
      expect(firstCell?.textContent).toBe('a')
    })

    it('keeps a required attribute without a default when asked to reset it', () => {
      const CellWithKind = TableCell.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            kind: {
              isRequired: true,
              validate: 'string',
              parseHTML: element => element.getAttribute('data-kind'),
              renderHTML: attributes => ({ 'data-kind': attributes.kind }),
            },
          }
        },
      })

      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Table,
          TableRow,
          CellWithKind,
          TableHeader,
        ],
        content:
          '<table><tbody><tr><td data-kind="note"><p>a</p></td><td data-kind="plain"><p>b</p></td></tr></tbody></table>',
      })
      editor.commands.setTextSelection(3)

      const firstCell = () => editor!.state.doc.firstChild!.firstChild!.firstChild!

      expect(editor.can().setCellAttributes({ kind: null })).toBe(false)
      expect(editor.can().setCellAttributes({ kind: undefined })).toBe(false)
      expect(editor.can().setCellAttribute('kind', undefined)).toBe(false)
      expect(editor.commands.setCellAttributes({ kind: null })).toBe(false)
      expect(editor.commands.setCellAttributes({ kind: undefined })).toBe(false)
      expect(editor.commands.setCellAttribute('kind', undefined)).toBe(false)
      expect(firstCell().attrs.kind).toBe('note')

      expect(editor.can().setCellAttributes({ kind: null, align: 'right' })).toBe(true)
      expect(editor.commands.setCellAttributes({ kind: null, align: 'right' })).toBe(true)
      expect(firstCell().attrs).toMatchObject({ kind: 'note', align: 'right' })
    })
  })

  describe('setCellAttribute', () => {
    it('resets colspan and rowspan to 1 for null, like setCellAttributes', () => {
      editor = createEditor(
        '<table><tbody>' +
          '<tr><td colspan="2" rowspan="2"><p>a</p></td><td><p>b</p></td></tr>' +
          '<tr><td><p>c</p></td></tr>' +
          '</tbody></table>',
      )
      editor.commands.setTextSelection(3)

      expect(editor.commands.setCellAttribute('colspan', null)).toBe(true)
      expect(editor.commands.setCellAttribute('rowspan', null)).toBe(true)

      const firstCell = editor.state.doc.firstChild?.firstChild?.firstChild

      expect(firstCell?.attrs).toMatchObject({ colspan: 1, rowspan: 1 })
    })

    it('stores null as it is, while setCellAttributes resets it to the default', () => {
      const CellWithSize = TableCell.extend({
        addAttributes() {
          return { ...this.parent?.(), size: { default: 'auto' } }
        },
      })

      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Table,
          TableRow,
          CellWithSize,
          TableHeader,
        ],
        content: '<table><tbody><tr><td><p>a</p></td></tr></tbody></table>',
      })
      editor.commands.setTextSelection(3)
      const size = () => editor!.state.doc.firstChild!.firstChild!.firstChild!.attrs.size

      expect(editor.commands.setCellAttribute('size', null)).toBe(true)
      expect(size()).toBeNull()

      expect(editor.commands.setCellAttributes({ size: null })).toBe(true)
      expect(size()).toBe('auto')
    })

    it('returns false for an attribute the cell does not define', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.commands.setCellAttribute('allign', 'x')).toBe(false)
      expect(cells(editor)[0]).toEqual({ text: 'a', align: null, colwidth: null })
    })

    it('returns false for a name that only an object prototype has', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.can().setCellAttributes({ toString: 'x' })).toBe(false)
      expect(editor.commands.setCellAttribute('constructor', 'x')).toBe(false)
    })

    it('returns false for a cell with a mark when the value does not change', () => {
      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Table,
          TableRow.extend({ marks: '_' }),
          TableCell,
          TableHeader,
          Mark.create({ name: 'highlight', renderHTML: () => ['mark', 0] }),
        ],
        content: {
          type: 'doc',
          content: [
            {
              type: 'table',
              content: [
                {
                  type: 'tableRow',
                  content: [
                    {
                      type: 'tableCell',
                      marks: [{ type: 'highlight' }],
                      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a' }] }],
                    },
                  ],
                },
              ],
            },
          ],
        },
      })
      editor.commands.setTextSelection(3)

      expect(editor.state.doc.firstChild!.firstChild!.firstChild!.marks).toHaveLength(1)
      expect(editor.can().setCellAttribute('align', null)).toBe(false)
    })

    it('returns false when the value does not change', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.commands.setCellAttribute('align', 'right')).toBe(true)
      expect(editor.commands.setCellAttribute('align', 'right')).toBe(false)
    })

    it('updates a cell selection whose later corner already has the value', () => {
      editor = createEditor()
      editor.commands.setTextSelection(LAST_CELL + 2)
      editor.commands.setCellAttribute('align', 'right')
      editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: LAST_CELL })

      expect(editor.can().setCellAttribute('align', 'right')).toBe(true)
      expect(editor.commands.setCellAttribute('align', 'right')).toBe(true)
      expect(cells(editor).map(cell => cell.align)).toEqual(['right', 'right', 'right', 'right'])
    })

    it('acts on the cell next to a gap cursor between cells', () => {
      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Table,
          TableRow.extend({ allowGapCursor: true }),
          TableCell,
          TableHeader,
        ],
        content,
      })

      const betweenFirstCells = 15
      const rowEnd = 20

      editor.view.dispatch(
        editor.state.tr.setSelection(new GapCursor(editor.state.doc.resolve(betweenFirstCells))),
      )

      expect(editor.commands.setCellAttribute('align', 'right')).toBe(true)
      expect(cells(editor).map(cell => cell.align)).toEqual([null, 'right', null, null])

      editor.view.dispatch(
        editor.state.tr.setSelection(new GapCursor(editor.state.doc.resolve(rowEnd))),
      )

      expect(editor.commands.setCellAttribute('align', 'center')).toBe(true)
      expect(cells(editor).map(cell => cell.align)).toEqual([null, 'center', null, null])

      editor.commands.setContent(
        '<table><tbody><tr><td><table><tbody>' +
          '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
          '</tbody></table></td></tr></tbody></table>',
      )

      const betweenNestedCells = 10

      editor.view.dispatch(
        editor.state.tr.setSelection(new GapCursor(editor.state.doc.resolve(betweenNestedCells))),
      )

      expect(editor.commands.setCellAttribute('align', 'right')).toBe(true)
      expect(cells(editor).map(cell => cell.align)).toEqual([null, null, 'right'])
    })

    it('resets to a default of undefined', () => {
      const CellWithKind = TableCell.extend({
        addAttributes() {
          return { ...this.parent?.(), kind: { default: undefined } }
        },
      })

      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Table,
          TableRow,
          CellWithKind,
          TableHeader,
        ],
        content: '<table><tbody><tr><td><p>a</p></td></tr></tbody></table>',
      })
      editor.commands.setTextSelection(3)
      const kind = () => editor!.state.doc.firstChild!.firstChild!.firstChild!.attrs.kind

      expect(editor.can().setCellAttribute('kind', undefined)).toBe(false)
      expect(editor.commands.setCellAttribute('kind', 'note')).toBe(true)
      expect(editor.commands.setCellAttributes({ kind: null })).toBe(true)
      expect(kind()).toBeUndefined()
      expect(editor.commands.setCellAttribute('kind', undefined)).toBe(false)
    })

    it('runs in a chain after another command', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)

      expect(editor.chain().insertContent('x').setCellAttribute('align', 'center').run()).toBe(true)
      expect(cells(editor)[0]).toMatchObject({ text: 'xa', align: 'center' })
    })

    it('sets them on a node selection of a cell in a chain', () => {
      editor = createEditor()

      expect(
        editor
          .chain()
          .setNodeSelection(SECOND_ROW_FIRST_CELL)
          .setCellAttribute('align', 'right')
          .run(),
      ).toBe(true)
      expect(cells(editor).map(cell => cell.align)).toEqual([null, null, 'right', null])
    })
  })

  describe('clearCells', () => {
    it('empties the cell around the cursor and keeps its attributes', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)
      editor.commands.setCellAttributes({ align: 'right' })

      expect(editor.commands.clearCells()).toBe(true)
      expect(cells(editor).map(cell => cell.text)).toEqual(['', 'b', 'c', 'd'])
      expect(cells(editor)[0].align).toBe('right')
      expect(editor.state.selection.$head.parent.type.name).toBe('paragraph')
      expect(editor.state.selection.from).toBe(IN_FIRST_CELL)
    })

    it('selects the cleared cell when its empty content has no cursor position', () => {
      const Divider = Node.create({
        name: 'divider',
        group: 'block',
        atom: true,
        selectable: false,
        renderHTML: () => ['hr'],
      })
      const CellWithDivider = TableCell.extend({ content: 'divider block*' })
      const cell = (text: string) => ({
        type: 'tableCell',
        content: [{ type: 'divider' }, { type: 'paragraph', content: [{ type: 'text', text }] }],
      })

      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Divider,
          Table,
          TableRow,
          CellWithDivider,
          TableHeader,
        ],
        content: {
          type: 'doc',
          content: [
            { type: 'table', content: [{ type: 'tableRow', content: [cell('a'), cell('b')] }] },
          ],
        },
      })

      // Inside the paragraph of the first cell, after the divider.
      editor.commands.setTextSelection(5)

      expect(editor.commands.clearCells()).toBe(true)
      expect(editor.state.selection.toJSON()).toEqual({ type: 'cell', anchor: 2, head: 2 })
    })

    it('empties every cell of a row', () => {
      editor = createEditor()
      editor.commands.setCellSelection({ anchorCell: SECOND_ROW_FIRST_CELL, headCell: LAST_CELL })

      expect(editor.commands.clearCells()).toBe(true)
      expect(cells(editor).map(cell => cell.text)).toEqual(['a', 'b', '', ''])
    })

    it('empties every cell of a cell selection, in a chain after another command', () => {
      editor = createEditor()
      editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: LAST_CELL })

      editor.chain().insertContentAt(0, '<p>x</p>', { updateSelection: false }).clearCells().run()

      expect(cells(editor).map(cell => cell.text)).toEqual(['', '', '', ''])
      expect(editor.state.doc.firstChild?.textContent).toBe('x')
    })

    it('leaves cells outside the selection alone in a table with a missing cell', () => {
      editor = createEditor(
        '<table><tbody>' +
          '<tr><td><p>a</p></td><td><p>b</p></td><td><p>c</p></td></tr>' +
          '<tr><td><p>d</p></td><td><p>e</p></td></tr>' +
          '</tbody></table>',
      )

      // From `c` to `e`, which covers `b` and the missing cell, before the table is repaired.
      editor.chain().setCellSelection({ anchorCell: 12, headCell: 24 }).clearCells().run()

      expect(cells(editor).map(cell => cell.text)).toEqual(['a', '', '', 'd', '', ''])
    })

    it('keeps the cell selection', () => {
      editor = createEditor()
      editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: LAST_CELL })

      editor.commands.clearCells()

      // Each earlier cell lost its one letter, so the last cell moved back by 3.
      expect(editor.state.selection.toJSON()).toEqual({
        type: 'cell',
        anchor: FIRST_CELL,
        head: LAST_CELL - 3,
      })
    })

    it('empties header cells and merged cells, and leaves one empty paragraph', () => {
      editor = createEditor(
        '<table><tbody>' +
          '<tr><th colspan="2"><p>title</p><p>more</p></th></tr>' +
          '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
          '</tbody></table>',
      )
      editor.commands.setTextSelection(3)

      expect(editor.commands.clearCells()).toBe(true)

      const header = editor.state.doc.firstChild?.firstChild?.firstChild

      expect(header?.type.name).toBe('tableHeader')
      expect(header?.attrs.colspan).toBe(2)
      expect(header?.childCount).toBe(1)
      expect(header?.textContent).toBe('')
      expect(cells(editor).map(cell => cell.text)).toEqual(['', 'a', 'b'])
    })

    it('is undone in one step', () => {
      editor = createEditor()
      editor.commands.setCellSelection({ anchorCell: FIRST_CELL, headCell: LAST_CELL })
      editor.commands.clearCells()

      editor.commands.undo()

      expect(cells(editor).map(cell => cell.text)).toEqual(['a', 'b', 'c', 'd'])
    })

    it('returns false for empty cells or outside a table', () => {
      editor = createEditor()
      editor.commands.setTextSelection(IN_FIRST_CELL)
      editor.commands.clearCells()

      expect(editor.can().clearCells()).toBe(false)

      editor.commands.setTextSelection(2)

      expect(editor.can().clearCells()).toBe(false)
    })

    it('empties a cell with a required, validated attribute and keeps its value', () => {
      const CellWithKind = TableCell.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            kind: {
              isRequired: true,
              validate: 'string',
              parseHTML: element => element.getAttribute('data-kind'),
              renderHTML: attributes => ({ 'data-kind': attributes.kind }),
            },
          }
        },
      })

      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Table,
          TableRow,
          CellWithKind,
          TableHeader,
        ],
        content:
          '<table><tbody><tr><td data-kind="note"><p>a</p></td><td data-kind="plain"><p>b</p></td></tr></tbody></table>',
      })
      editor.commands.setTextSelection(3)

      expect(editor.can().clearCells()).toBe(true)
      expect(editor.commands.clearCells()).toBe(true)
      expect(editor.state.doc.firstChild!.firstChild!.firstChild!.attrs.kind).toBe('note')
      expect(editor.state.doc.textContent).toBe('b')
    })
  })
})
