import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

const cell = (text: string, colwidth: number[] | null = null) =>
  `<td${colwidth ? ` colwidth="${colwidth.join(',')}"` : ''}><p>${text}</p></td>`

const table = (attributes: string, ...cells: string[]) =>
  `<table${attributes}><tbody><tr>${cells.join('')}</tr></tbody></table><p>after</p>`

const createEditor = (content: string) => {
  const element = document.createElement('div')

  document.body.appendChild(element)

  return new Editor({
    element,
    extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
    content,
  })
}

const widths = (editor: Editor) => {
  const found: unknown[] = []

  editor.state.doc.firstChild?.firstChild?.forEach(cell => found.push(cell.attrs.colwidth))

  return { width: editor.state.doc.firstChild?.attrs.width, columns: found }
}

const IN_TABLE = 4

describe('table width commands', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  describe('fitTableToPage', () => {
    it('makes a pixel table 100% wide and keeps the proportions', () => {
      editor = createEditor(table('', cell('a', [100]), cell('b', [300])))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.fitTableToPage()).toBe(true)
      expect(widths(editor)).toEqual({ width: 100, columns: [[100], [300]] })
      expect(editor.can().fitTableToPage()).toBe(false)
    })

    it('gives a column without a width the average share', () => {
      editor = createEditor(table(' style="width: 60%"', cell('a', [20]), cell('b')))
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToPage()

      expect(widths(editor)).toEqual({ width: 100, columns: [[20], [20]] })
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

    it('gives a relative table equal shares and keeps its width', () => {
      editor = createEditor(table(' style="width: 80%"', cell('a', [1]), cell('b', [3])))
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.distributeColumns()

      expect(widths(editor)).toEqual({ width: 80, columns: [[2], [2]] })
    })

    it('leaves a pixel table without stored widths alone', () => {
      editor = createEditor(table('', cell('a'), cell('b')))
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().distributeColumns()).toBe(false)
    })
  })

  describe('fitTableToContents', () => {
    // The tests run without layout: a cell is 10px per character of its text, and the
    // container is `CONTAINER` wide. At a fixed width, the cells share it by their text.
    const CONTAINER = 200

    const layOut = () => {
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(CONTAINER)
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: Element,
      ) {
        const copy = this.closest('table')
        const text = this.textContent ?? ''
        const fixed = copy?.style.width.endsWith('px')
        const total = copy?.textContent?.length ?? 1
        const width = fixed ? (CONTAINER * text.length) / total : text.length * 10

        return DOMRect.fromRect({ width, height: 20 })
      })
    }

    it('gives each column the width of its content when the table fits', () => {
      editor = createEditor(table(' style="width: 100%"', cell('abc', [1]), cell('abcdefg', [1])))
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.commands.fitTableToContents()).toBe(true)
      expect(widths(editor)).toEqual({ width: null, columns: [[31], [71]] })
    })

    it('stores a header word wider than measured, so it does not wrap', () => {
      editor = createEditor(
        '<table><tbody><tr><th><p>Quarter</p></th><th><p>Sales</p></th></tr></tbody></table>',
      )
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(CONTAINER)
      // A word rarely ends on a whole pixel.
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: Element,
      ) {
        return DOMRect.fromRect({ width: (this.textContent?.length ?? 0) * 7.3, height: 20 })
      })
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContents()

      const quarter = 'Quarter'.length * 7.3
      const [stored] = widths(editor).columns as number[][]

      expect(stored[0]).toBeGreaterThan(quarter + 0.5)
      expect(Number.isInteger(stored[0])).toBe(true)
    })

    it('makes a table wider than its container 100% wide, so the content wraps', () => {
      editor = createEditor(table('', cell('a'.repeat(15)), cell('b'.repeat(25))))
      layOut()
      editor.commands.setTextSelection(IN_TABLE)

      editor.commands.fitTableToContents()

      expect(widths(editor)).toEqual({ width: 100, columns: [[76], [126]] })
    })

    it('measures every part of a table drawn in several elements', () => {
      editor = createEditor(
        '<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr>' +
          '<tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table><p>after</p>',
      )
      layOut()

      // Two pages: the first row on one, the second on the next, below a repeated first row.
      const part = (...rows: string[][]) => {
        const element = document.createElement('table')

        element.innerHTML = `<tbody>${rows
          .map(row => `<tr>${row.map(text => `<td><p>${text}</p></td>`).join('')}</tr>`)
          .join('')}</tbody>`
        document.body.appendChild(document.createElement('div')).appendChild(element)

        return element
      }
      const parts = [part(['abc', 'abcdefg']), part(['abc', 'abcdefg'], ['x', 'xxxxxxxxx'])]

      editor.storage.table.findTableElements = () => parts
      editor.commands.setTextSelection(IN_TABLE)

      expect(editor.can().fitTableToContents()).toBe(true)
      expect(editor.commands.fitTableToContents()).toBe(true)
      expect(widths(editor)).toEqual({ width: null, columns: [[31], [91]] })
    })
  })
})
