import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { columnWidthsToFit, Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

const cell = (text: string, colwidth: number[] | null = null) =>
  `<td${colwidth ? ` colwidth="${colwidth.join(',')}"` : ''}><p>${text}</p></td>`

const table = (attributes: string, ...cells: string[]) =>
  `<table${attributes}><tbody><tr>${cells.join('')}</tr></tbody></table><p>after</p>`

const createEditor = (content: string, table = Table) => {
  const element = document.createElement('div')

  document.body.appendChild(element)

  return new Editor({
    element,
    extensions: [Document, Paragraph, Text, table, TableRow, TableCell, TableHeader],
    content,
  })
}

const widths = (editor: Editor) => {
  const found: unknown[] = []

  editor.state.doc.firstChild?.firstChild?.forEach(cell => found.push(cell.attrs.colwidth))

  return { width: editor.state.doc.firstChild?.attrs.relativeWidth, columns: found }
}

const IN_TABLE = 4

// The parts of the editor view's DOM observer the tests use. They are not public.
type DOMObserver = { stop: () => void; start: () => void }

// The text node of the paragraph after the table.
const lastText = (editor: Editor) => editor.view.dom.lastElementChild!.firstChild as CharacterData

describe('table width commands', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  describe('fitTableToContainer', () => {
    it('makes a pixel table 100% wide and keeps the proportions', () => {
      editor = createEditor(table('', cell('a', [100]), cell('b', [300])))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.fitTableToContainer()).toBe(true)
      expect(widths(editor)).toEqual({ width: 100, columns: [[100], [300]] })
      expect(editor.can().fitTableToContainer()).toBe(false)
    })

    it('gives a column without a width the average share', () => {
      editor = createEditor(table(' style="width: 60%"', cell('a', [20]), cell('b')))
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContainer()

      expect(widths(editor)).toEqual({ width: 100, columns: [[20], [20]] })
    })

    it('gives a table without stored widths equal shares', () => {
      editor = createEditor(table('', cell('a'), cell('b')))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.fitTableToContainer()).toBe(true)
      expect(widths(editor)).toEqual({ width: 100, columns: [[1], [1]] })
      expect(editor.can().fitTableToContainer()).toBe(false)
    })

    it('keeps the proportions when a negative width gets a fractional average share', () => {
      editor = createEditor(
        table(' style="width: 80%"', cell('a', [-5]), cell('b', [1]), cell('c', [2])),
      )
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContainer()

      expect(widths(editor)).toEqual({ width: 100, columns: [[3], [2], [4]] })
    })

    it('keeps the proportions when the average share is a fraction', () => {
      editor = createEditor(table(' style="width: 80%"', cell('a', [1]), cell('b'), cell('c', [2])))
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContainer()

      expect(widths(editor)).toEqual({ width: 100, columns: [[2], [3], [4]] })
    })
  })

  describe('distributeColumns', () => {
    it('makes the columns equal and keeps the total', () => {
      editor = createEditor(table('', cell('a', [100]), cell('b', [300])))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.distributeColumns()).toBe(true)
      expect(widths(editor)).toEqual({ width: null, columns: [[200], [200]] })
      expect(editor.can().distributeColumns()).toBe(false)
    })

    it('counts a negative pixel width as no width', () => {
      editor = createEditor(
        table('', cell('a', [-100]), cell('b', [50])),
        Table.configure({ defaultCellMinWidth: 120 }),
      )
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.distributeColumns()

      expect(widths(editor)).toEqual({ width: null, columns: [[85], [85]] })
    })

    it('counts a pixel column without a width at its default minimum, as it renders', () => {
      editor = createEditor(
        table('', cell('a', [50]), cell('b')),
        Table.configure({ defaultCellMinWidth: 120 }),
      )
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.distributeColumns()

      expect(widths(editor)).toEqual({ width: null, columns: [[85], [85]] })
    })

    it('gives a relative table equal shares and keeps its width', () => {
      editor = createEditor(table(' style="width: 80%"', cell('a', [1]), cell('b', [3])))
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.distributeColumns()

      expect(widths(editor)).toEqual({ width: 80, columns: [[2], [2]] })
    })

    it('leaves a relative table without stored widths alone, its columns are equal already', () => {
      editor = createEditor(table(' style="width: 80%"', cell('a'), cell('b')))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().distributeColumns()).toBe(false)
      expect(editor.commands.distributeColumns()).toBe(false)
      expect(widths(editor)).toEqual({ width: 80, columns: [null, null] })
    })

    it('leaves a pixel table without stored widths alone', () => {
      editor = createEditor(table('', cell('a'), cell('b')))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().distributeColumns()).toBe(false)
    })
  })

  describe('fitTableToContents', () => {
    // The tests run without layout. A cell's content is 10px per character unwrapped, and
    // 10px per character of its longest word at its narrowest. The container is
    // `CONTAINER` wide.
    const CONTAINER = 200

    const layOut = (pixelsPerCharacter = 10) => {
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(CONTAINER)
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: Element,
      ) {
        const text = this.textContent ?? ''
        const narrowest = this.closest('table')?.style.width === '0px'
        const longestWord = Math.max(...text.split(' ').map(word => word.length))
        const characters = narrowest ? longestWord : text.length

        return DOMRect.fromRect({ width: characters * pixelsPerCharacter, height: 20 })
      })
    }

    it('gives each column the width of its content when the table fits', () => {
      editor = createEditor(table(' style="width: 100%"', cell('abc', [1]), cell('abcdefg', [1])))
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.fitTableToContents()).toBe(true)
      expect(widths(editor)).toEqual({ width: null, columns: [[31], [71]] })
    })

    it('keeps the fitted width through getHTML() when an extension keeps the table style', () => {
      const StyledTable = Table.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            style: { default: null, parseHTML: element => element.getAttribute('style') },
          }
        },
      })

      editor = createEditor(
        table(' style="width: 80%; color: red"', cell('abc', [1]), cell('abcdefg', [1])),
        StyledTable,
      )
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.fitTableToContents()).toBe(true)
      expect(editor.state.doc.firstChild?.attrs.style).toBe('color: red')

      editor.commands.setContent(editor.getHTML())

      expect(widths(editor)).toEqual({ width: null, columns: [[31], [71]] })
      expect(editor.state.doc.firstChild?.attrs.style).toMatch(/^color: red;?$/)
    })

    it('stores a header word wider than measured, so it does not wrap', () => {
      editor = createEditor(
        '<table><tbody><tr><th><p>Quarter</p></th><th><p>Sales</p></th></tr></tbody></table>',
      )
      // A word rarely ends on a whole pixel.
      layOut(7.3)
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContents()

      const quarter = 'Quarter'.length * 7.3
      const [stored] = widths(editor).columns as number[][]

      expect(stored[0]).toBeGreaterThan(quarter + 0.5)
      expect(Number.isInteger(stored[0])).toBe(true)
    })

    it('makes a table wider than its container 100% wide, so the content wraps', () => {
      // 170px unwrapped and 50px at the narrowest, against 260px and 100px.
      editor = createEditor(
        table('', cell('aaaaa aaaaa aaaaa'), cell('bbbbbbbbbb bbbbbbbbbb bbbb')),
      )
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContents()

      // The 50px left beyond the narrowest widths go 120 to 160, as the columns can grow.
      expect(widths(editor)).toEqual({ width: 100, columns: [[73], [130]] })
    })

    it('keeps a table inside a container narrower than its longest words', () => {
      // 150px and 120px words against 200px.
      editor = createEditor(table('', cell('aaaaaaaaaaaaaaa'), cell('bbbbbbbbbbbb')))
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContents()

      // The words' widths become shares of 100%, so the words overflow their cells.
      expect(widths(editor)).toEqual({ width: 100, columns: [[151], [121]] })
    })

    it('widens the columns under a cell that spans them where it is wider', () => {
      editor = createEditor(
        '<table><tbody><tr><td colspan="2"><p>a spanning title</p></td></tr>' +
          '<tr><td><p>ab</p></td><td><p>abcdef</p></td></tr></tbody></table><p>after</p>',
      )
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContents()

      // 160px of title over 20px and 60px of columns: the 80px more go 1 to 3.
      expect(widths(editor)).toEqual({ width: null, columns: [[41, 121]] })
    })

    it('measures without the editor seeing the copy, also without a node view', async () => {
      editor = createEditor(
        table('', cell('abc'), cell('abcdefg')),
        Table.configure({ View: null }),
      )
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      const transactions: unknown[] = []

      editor.on('transaction', ({ transaction }) => transactions.push(transaction))
      editor.commands.fitTableToContents()

      expect(widths(editor)).toEqual({ width: null, columns: [[31], [71]] })

      const rendered = editor.view.dom.querySelector('table')

      await new Promise(resolve => setTimeout(resolve, 50))

      // Had the editor read the copy as a change, it would draw the table again.
      expect(editor.view.dom.querySelector('table')).toBe(rendered)
      expect(transactions).toHaveLength(1)
      expect(editor.view.dom.querySelectorAll('table')).toHaveLength(1)
    })

    it('measures a copy that keeps the table padding and borders', () => {
      editor = createEditor(table('', cell('abc'), cell('abcdefg')))
      editor.commands.setTextSelection(IN_TABLE)
      editor.commands.setTableCellPadding({ left: 20 })
      editor.commands.setTableBorders({ top: '3px solid red' })
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(CONTAINER)

      const copyStyles: CSSStyleDeclaration[] = []

      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: Element,
      ) {
        const copy = this.closest('table')

        if (copy?.style.position === 'absolute') {
          copyStyles.push(copy.style)
        }

        return DOMRect.fromRect({ width: (this.textContent?.length ?? 0) * 10, height: 20 })
      })

      expect(editor.commands.fitTableToContents()).toBe(true)
      expect(copyStyles.length).toBeGreaterThan(0)
      copyStyles.forEach(style => {
        expect(style.getPropertyValue('--tt-table-cell-padding-left')).toBe('20px')
        expect(style.getPropertyValue('--tt-table-border-top')).toBe('3px solid red')
      })
    })

    it('removes the copy when measuring fails', () => {
      editor = createEditor(table('', cell('abc'), cell('abcdefg')))
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => {
        throw new Error('no layout')
      })
      editor.commands.setTextSelection(IN_TABLE)

      expect(() => editor!.commands.fitTableToContents()).toThrow('no layout')
      expect(document.querySelectorAll('table')).toHaveLength(1)
    })

    it('keeps the DOM observer stopped while the editor has stopped it', async () => {
      editor = createEditor(
        table('', cell('abc'), cell('abcdefg')),
        Table.configure({ View: null }),
      )
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      // As while the editor updates its DOM, where a node view may measure a table.
      const { domObserver } = editor.view as unknown as { domObserver: DOMObserver }

      domObserver.stop()
      editor.storage.table.measureTableColumns(editor.view, 0, { measure: true })

      // A change the editor reads only while its observer runs.
      lastText(editor).data = 'changed'
      await new Promise(resolve => setTimeout(resolve, 50))
      domObserver.start()

      expect(editor.state.doc.lastChild?.textContent).toBe('after')
    })

    it('leaves the editor the changes from before the measurement', async () => {
      editor = createEditor(
        table('', cell('abc'), cell('abcdefg')),
        Table.configure({ View: null }),
      )
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      lastText(editor).data = 'changed'
      editor.commands.fitTableToContents()
      await new Promise(resolve => setTimeout(resolve, 50))

      expect(editor.state.doc.lastChild?.textContent).toBe('changed')
      expect(widths(editor)).toEqual({ width: null, columns: [[31], [71]] })
    })

    it('can check without measuring the columns', () => {
      editor = createEditor(table('', cell('abc', [50]), cell('abcdefg', [50])))
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      const measure = vi.spyOn(Element.prototype, 'getBoundingClientRect')

      measure.mockClear()

      expect(editor.can().fitTableToContents()).toBe(true)
      expect(measure).not.toHaveBeenCalled()
      expect(widths(editor)).toEqual({ width: null, columns: [[50], [50]] })

      // Also once the widths would not change, so the check stays cheap.
      editor.commands.fitTableToContents()
      measure.mockClear()

      expect(editor.can().fitTableToContents()).toBe(true)
      expect(measure).not.toHaveBeenCalled()
    })

    it('cannot fit a table it cannot measure', () => {
      // Without layout, the container has no width.
      editor = createEditor(table('', cell('abc'), cell('abcdefg')))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().fitTableToContents()).toBe(false)
    })

    it('cannot fit a table in an editor that was never mounted', () => {
      editor = new Editor({
        element: null,
        extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
        content: table('', cell('a', [50]), cell('b', [50])),
      })
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().fitTableToContents()).toBe(false)
      expect(editor.commands.fitTableToContents()).toBe(false)
      expect(widths(editor)).toEqual({ width: null, columns: [[50], [50]] })
    })

    it('cannot fit a table after the editor was unmounted', () => {
      editor = createEditor(table('', cell('a', [50]), cell('b', [50])))
      layOut()
      editor.commands.setTextSelection(IN_TABLE)
      expect(editor.can().fitTableToContents()).toBe(true)

      editor.unmount()

      expect(editor.can().fitTableToContents()).toBe(false)
      expect(editor.commands.fitTableToContents()).toBe(false)
      expect(widths(editor)).toEqual({ width: null, columns: [[50], [50]] })
    })

    it('measures a cell that a cell above spans into in its own column', () => {
      editor = createEditor(
        '<table><tbody><tr><td rowspan="2"><p>a</p></td><td><p>abcdef</p></td></tr>' +
          '<tr><td><p>abc</p></td></tr></tbody></table><p>after</p>',
      )
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContents()

      // "abc" is in the second column, under "abcdef", not in the first.
      expect(widths(editor)).toEqual({ width: null, columns: [[25], [61]] })
    })

    it('fits a table after earlier steps in the same chain', () => {
      editor = createEditor(table('', cell('abc'), cell('abcdefg')))
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      editor
        .chain()
        .insertContentAt(0, '<p>before</p>', { updateSelection: false })
        .fitTableToContents()
        .run()

      const fitted = editor.state.doc.child(1)

      expect(fitted.type.name).toBe('table')
      expect(fitted.firstChild?.firstChild?.attrs.colwidth).toEqual([31])
      expect(fitted.firstChild?.lastChild?.attrs.colwidth).toEqual([71])
    })

    it('fits from the widths an extension measured for it', () => {
      editor = createEditor(table('', cell('a'), cell('b')))
      editor.storage.table.measureTableColumns = () => ({
        containerWidth: 200,
        min: [10, 20],
        max: [30, 90],
      })
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().fitTableToContents()).toBe(true)
      expect(editor.commands.fitTableToContents()).toBe(true)
      expect(widths(editor)).toEqual({ width: null, columns: [[31], [91]] })
    })

    it('does nothing with a measurement of other columns than the table has', () => {
      editor = createEditor(table('', cell('a', [50]), cell('b', [50])))
      editor.storage.table.measureTableColumns = () => ({
        containerWidth: 200,
        min: [10],
        max: [30, 90],
      })
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.fitTableToContents()).toBe(false)
      expect(widths(editor)).toEqual({ width: null, columns: [[50], [50]] })
    })

    it('does nothing while an extension has no widths for it', () => {
      editor = createEditor(table('', cell('a', [50]), cell('b', [50])))
      editor.storage.table.measureTableColumns = () => null
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().fitTableToContents()).toBe(false)
      expect(editor.commands.fitTableToContents()).toBe(false)
      expect(widths(editor)).toEqual({ width: null, columns: [[50], [50]] })
    })
  })

  describe('columnWidthsToFit', () => {
    it('keeps the narrowest widths where the container is narrower than them', () => {
      expect(columnWidthsToFit({ containerWidth: 50, min: [40, 30], max: [80, 60] }, 25)).toEqual({
        widths: [41, 31],
        fits: false,
      })
    })

    it('gives a column without a cell of its own the average', () => {
      expect(
        columnWidthsToFit({ containerWidth: 500, min: [20, undefined], max: [100, undefined] }, 25),
      ).toEqual({ widths: [101, 101], fits: true })
    })

    it('does not fit a table that only fits before its widths are rounded up', () => {
      // 99px of content, but 51px and 50px once rounded up for the wrap allowance.
      expect(
        columnWidthsToFit({ containerWidth: 100, min: [10, 10], max: [50, 49] }, 25).fits,
      ).toBe(false)
      expect(columnWidthsToFit({ containerWidth: 101, min: [10, 10], max: [50, 49] }, 25)).toEqual({
        widths: [51, 50],
        fits: true,
      })
    })

    it('counts the minimum column width when it decides whether the table fits', () => {
      expect(columnWidthsToFit({ containerWidth: 60, min: [5, 5], max: [10, 10] }, 25).fits).toBe(
        true,
      )
      expect(columnWidthsToFit({ containerWidth: 40, min: [5, 5], max: [10, 10] }, 25).fits).toBe(
        false,
      )
    })

    it('never stores a column narrower than the minimum width', () => {
      expect(
        columnWidthsToFit({ containerWidth: 500, min: [2, 3], max: [4, 5] }, 25).widths,
      ).toEqual([25, 25])
    })
  })
})
