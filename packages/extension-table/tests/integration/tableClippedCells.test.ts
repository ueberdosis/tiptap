import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

// The tests run without layout, so heights are fed in: each character of a cell's text is
// 20px tall, and the wrapper in an exact row is 40px high unless `expanded` says it shows
// all. A row is exact by its own height, or by a table style on a `style-exact` table.
const LINE = 20
const CLIP_HEIGHT = '40px'
let expanded = false

const cell = (text: string, rowspan = 1) => ({
  type: 'tableCell',
  attrs: { rowspan },
  content: [{ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] }],
})

const row = (height: unknown, ...cells: object[]) => ({
  type: 'tableRow',
  attrs: { height },
  content: cells,
})

const exact = { rule: 'exact', value: 48 }

const doc = (...rows: object[]) => ({
  type: 'doc',
  content: [{ type: 'table', content: rows }],
})

const createEditor = (content: object, clipToRowHeight = true, styleExact = false) =>
  new Editor({
    extensions: [
      Document,
      Paragraph,
      Text,
      Table.configure({ HTMLAttributes: styleExact ? { class: 'style-exact' } : {} }),
      TableRow,
      TableCell.configure({ clipToRowHeight }),
      TableHeader,
    ],
    content,
  })

const marked = (editor: Editor) =>
  Array.from(editor.view.dom.querySelectorAll('[data-tt-clipped]')).map(cell => cell.textContent)

const measured = () => new Promise(resolve => setTimeout(resolve, 50))

describe('clipped cells', () => {
  let editor: Editor | undefined

  beforeEach(() => {
    expanded = false
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return (this.textContent?.length ?? 0) * LINE
      },
    })
    const getComputedStyle = window.getComputedStyle.bind(window)

    vi.spyOn(window, 'getComputedStyle').mockImplementation(element => {
      const style = getComputedStyle(element)

      if (!element.hasAttribute('data-tt-cell-content')) {
        return style
      }

      const row = element.closest('tr') as HTMLElement
      const rule = row.getAttribute('data-tt-height-rule')
      const exactRow = rule ? rule === 'exact' : !!row.closest('table.style-exact')
      const maxHeight = exactRow && !expanded ? CLIP_HEIGHT : 'none'

      return { ...style, maxHeight } as CSSStyleDeclaration
    })
  })

  afterEach(() => {
    editor?.destroy()
    editor = undefined
    vi.restoreAllMocks()
    delete (HTMLElement.prototype as { scrollHeight?: number }).scrollHeight
  })

  it('marks the cells of an exact row whose content does not fit', async () => {
    editor = createEditor(
      doc(row(exact, cell('ab'), cell('abc')), row(null, cell('abcd'), cell(''))),
    )
    await measured()

    expect(marked(editor)).toEqual(['abc'])
  })

  it('follows the content as it changes', async () => {
    editor = createEditor(doc(row(exact, cell('ab'))))
    await measured()

    expect(marked(editor)).toEqual([])

    editor.commands.insertContentAt(4, 'xyz')
    await measured()

    expect(marked(editor)).toEqual(['xyzab'])

    editor.commands.setContent(doc(row(exact, cell('a'))))
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('keeps the mark while a stylesheet shows the whole cell', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expanded = true
    editor.commands.insertContentAt(4, 'x')
    await measured()

    expect(marked(editor)).toEqual(['xabc'])
  })

  it('skips cells that span rows, rows that are not exact, and editors without clipping', async () => {
    editor = createEditor(doc(row(exact, cell('abc', 2), cell('b')), row(exact, cell('c'))))
    await measured()

    expect(marked(editor)).toEqual([])

    editor.destroy()
    editor = createEditor(doc(row({ rule: 'atLeast', value: 48 }, cell('abc'))))
    await measured()

    expect(marked(editor)).toEqual([])

    editor.destroy()
    editor = createEditor(doc(row(exact, cell('abc'))), false)
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('marks the cells of rows that a table style makes exact', async () => {
    editor = createEditor(
      doc(row(null, cell('abc')), row({ rule: 'atLeast', value: 48 }, cell('abcd'))),
      true,
      true,
    )
    await measured()

    expect(marked(editor)).toEqual(['abc'])
  })

  it('watches the wrappers too, so a stylesheet that expands one measures again', async () => {
    const observed: Element[] = []

    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe(element: Element) {
          observed.push(element)
        }

        unobserve() {}

        disconnect() {}
      },
    )
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expect(observed.some(element => element.hasAttribute('data-tt-cell-content'))).toBe(true)
    vi.unstubAllGlobals()
  })

  it('never reaches the HTML', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expect(marked(editor)).toEqual(['abc'])
    expect(editor.getHTML()).not.toContain('data-tt-clipped')
  })
})
