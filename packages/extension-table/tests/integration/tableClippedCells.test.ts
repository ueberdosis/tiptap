import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import {
  rowResizingPluginKey,
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

// The tests run without layout, so heights are fed in: each character of a cell's text is
// 20px tall, and the wrapper in an exact row is `clipHeight` high unless `expanded` says it
// shows all. A row is exact by its own height, or by a table style on a `style-exact` table.
const LINE = 20
let clipHeight = '40px'
let expanded = false

const cell = (text: string, rowspan = 1) => ({
  type: 'tableCell',
  attrs: { rowspan },
  content: [{ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] }],
})

const header = (text: string) => ({ ...cell(text), type: 'tableHeader' })

const row = (rowHeight: unknown, ...cells: object[]) => ({
  type: 'tableRow',
  attrs: { rowHeight },
  content: cells,
})

const exact = { rule: 'exact', value: 48 }

const table = (...rows: object[]) => ({ type: 'table', content: rows })

const paragraph = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] })

const doc = (...rows: object[]) => ({ type: 'doc', content: [table(...rows)] })

const createEditor = (content: object, clipToRowHeight = true, styleExact = false) =>
  new Editor({
    extensions: [
      Document,
      Paragraph,
      Text,
      UndoRedo,
      Table.configure({
        HTMLAttributes: styleExact ? { class: 'style-exact' } : {},
        rowResizable: true,
      }),
      TableRow,
      TableCell.configure({ clipToRowHeight }),
      TableHeader.configure({ clipToRowHeight }),
    ],
    content,
  })

const marked = (editor: Editor) =>
  Array.from(editor.view.dom.querySelectorAll('[data-tt-clipped]')).map(cell => cell.textContent)

// The tables of a style-exact table get an exact height from the style, nested ones do not,
// as the stylesheet resets it on each table.
const isStyleExact = (element: Element) =>
  !!element.closest('table')?.classList.contains('style-exact')

// Every element whose layout or style was read since the counter was last cleared.
const reads: Element[] = []

let frames = new Map<number, FrameRequestCallback>()
let lastFrame = 0

// Runs the frames the plugin asked for.
const measured = async () => {
  while (frames.size) {
    const [[id, callback]] = frames

    frames.delete(id)
    callback(0)
  }
}

const observers: FakeResizeObserver[] = []

class FakeResizeObserver {
  observed = new Set<Element>()

  disconnected = false

  constructor(private callback: ResizeObserverCallback) {
    observers.push(this)
  }

  observe(element: Element) {
    this.observed.add(element)
    this.started.push(element)
  }

  // Elements watched since the last `report`, which a real observer reports once.
  started: Element[] = []

  report() {
    const entries = this.started.map(target => ({ target }) as ResizeObserverEntry)

    this.started = []
    this.callback(entries, this as unknown as ResizeObserver)
  }

  unobserve(element: Element) {
    this.observed.delete(element)
  }

  disconnect() {
    this.disconnected = true
    this.observed.clear()
  }

  // A change of size, reported after the first reports a real observer sends.
  resize(element: Element) {
    this.report()
    this.callback([{ target: element } as ResizeObserverEntry], this as unknown as ResizeObserver)
  }
}

describe('clipped cells', () => {
  let editor: Editor | undefined

  beforeEach(() => {
    clipHeight = '40px'
    expanded = false
    reads.length = 0
    frames = new Map()
    observers.length = 0
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      lastFrame += 1
      frames.set(lastFrame, callback)

      return lastFrame
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      frames.delete(id)
    })
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get(this: HTMLElement) {
        reads.push(this)

        return (this.textContent?.length ?? 0) * LINE
      },
    })
    const getComputedStyle = window.getComputedStyle.bind(window)

    vi.spyOn(window, 'getComputedStyle').mockImplementation(element => {
      reads.push(element)

      const style = getComputedStyle(element)

      if (element.tagName === 'TR') {
        const styleHeight = isStyleExact(element) ? '40px' : ''

        return {
          getPropertyValue: (name: string) =>
            name === '--tt-table-style-row-exact-height' ? styleHeight : '',
        } as CSSStyleDeclaration
      }

      if (!element.hasAttribute('data-tt-cell-content')) {
        return style
      }

      const row = element.closest('tr') as HTMLElement
      const rule =
        row.getAttribute('data-tt-row-resize-preview') ?? row.getAttribute('data-tt-height-rule')
      const exactRow = rule ? rule === 'exact' : isStyleExact(row)
      const maxHeight = exactRow && !expanded ? clipHeight : 'none'

      return { ...style, maxHeight } as CSSStyleDeclaration
    })
  })

  afterEach(() => {
    editor?.destroy()
    editor = undefined
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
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

  it('measures again when a cell that was shown whole is clipped again', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expanded = true
    // The cell is shortened while it is shown whole, so it fits once it is clipped again.
    editor.commands.deleteRange({ from: 4, to: 6 })
    await measured()

    expect(marked(editor)).toEqual(['c'])

    expanded = false
    editor.view.dom
      .querySelector('td')!
      .dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('measures again when the cursor leaves a cell that was shown whole', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expanded = true
    editor.commands.deleteRange({ from: 4, to: 6 })
    await measured()

    expanded = false
    editor.commands.setTextSelection(5)
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('measures again when the cursor leaves with an edit in another table', async () => {
    editor = createEditor({
      type: 'doc',
      content: [table(row(exact, cell('abc'))), table(row(null, cell('z')))],
    })
    await measured()

    expanded = true
    editor.commands.deleteRange({ from: 4, to: 6 })
    await measured()

    expect(marked(editor)).toEqual(['c'])

    expanded = false
    // Inside "z" in the second table: the cursor moves and the document changes at once.
    const inZ = editor.state.doc.firstChild!.nodeSize + 4

    editor.chain().setTextSelection(inZ).insertContent('y').run()
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('forgets a table shown whole once it is replaced', async () => {
    editor = createEditor({
      type: 'doc',
      content: [paragraph('p'), table(row(exact, cell('abc')))],
    })
    await measured()

    const tablePos = editor.state.doc.firstChild!.nodeSize

    expanded = true
    editor.view.dispatch(editor.state.tr.insertText('x', tablePos + 4))
    await measured()

    const oldTableDOM = editor.view.nodeDOM(tablePos)

    expanded = false
    const tableEnd = tablePos + editor.state.doc.child(1).nodeSize
    const selection = editor.state.selection

    editor.view.dispatch(
      editor.state.tr.replaceWith(tablePos, tableEnd, editor.schema.nodeFromJSON(paragraph('q'))),
    )
    await measured()

    expect(editor.state.selection.eq(selection)).toBe(true)
    expect(editor.view.dom.contains(oldTableDOM)).toBe(false)

    editor.view.dom.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))

    expect(frames.size).toBe(0)
  })

  it('follows the row resize preview and clears when the drag ends without a change', async () => {
    const belowContentTable = {
      ...table(row(null, cell('abc'))),
      attrs: { rowResizeBelowContent: true },
    }

    editor = createEditor({ type: 'doc', content: [belowContentTable] })
    await measured()

    expect(marked(editor)).toEqual([])

    const resize = (meta: object) =>
      editor!.view.dispatch(editor!.state.tr.setMeta(rowResizingPluginKey, meta))

    // Dragged from 60px to 40px, below the content, so the row shows as exact.
    resize({ setActiveRow: 1 })
    resize({ setDragging: { startHeight: 60, contentHeight: 60, offset: -20 } })
    await measured()

    expect(marked(editor)).toEqual(['abc'])

    resize({ setDragging: null })
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('measures the dragged row again when setEditable(false) cancels the drag', async () => {
    vi.stubGlobal('ResizeObserver', undefined)

    const belowContentTable = {
      ...table(row(null, cell('abc'))),
      attrs: { rowResizeBelowContent: true },
    }

    editor = createEditor({ type: 'doc', content: [belowContentTable] })
    await measured()

    const resize = (meta: object) =>
      editor!.view.dispatch(editor!.state.tr.setMeta(rowResizingPluginKey, meta))

    resize({ setActiveRow: 1 })
    resize({ setDragging: { startHeight: 60, contentHeight: 60, offset: -20 } })
    await measured()

    expect(marked(editor)).toEqual(['abc'])

    editor.setEditable(false)
    await measured()

    expect(marked(editor)).toEqual([])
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
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    const wrapper = editor.view.dom.querySelector('[data-tt-cell-content]')!

    expect(observers[0].observed.has(wrapper)).toBe(true)
  })

  it('measures a table again when the content of a cell changes size', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expect(marked(editor)).toEqual(['abc'])

    // The row got taller without a change of the document.
    clipHeight = '80px'
    observers[0].resize(editor.view.dom.querySelector('[data-tt-cell-content]')!)
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('stops measuring and watching when the editor is destroyed', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    const [observer] = observers

    editor.commands.insertContentAt(4, 'x')
    editor.destroy()

    expect(observer.disconnected).toBe(true)
    expect(frames.size).toBe(0)
  })

  it('marks header cells', async () => {
    editor = createEditor(doc(row(exact, header('abc'), cell('a'))))
    await measured()

    expect(marked(editor)).toEqual(['abc'])
  })

  it('measures the rows of a nested table by their own height', async () => {
    const nested = {
      type: 'tableCell',
      content: [table(row(exact, cell('abc')), row(null, cell('defg')))],
    }

    editor = createEditor(doc(row(null, nested, cell('hijkl'))))
    await measured()

    expect(marked(editor)).toEqual(['abc'])
  })

  it('unmarks the cells of a row that is no longer exact', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expect(marked(editor)).toEqual(['abc'])

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(1, 'rowHeight', null)

      return true
    })
    await measured()

    expect(marked(editor)).toEqual([])
  })

  it('keeps the mark of a row a table style makes exact while a stylesheet shows it whole', async () => {
    editor = createEditor(doc(row(null, cell('abc'))), true, true)
    await measured()

    expanded = true
    editor.commands.insertContentAt(4, 'x')
    await measured()

    expect(marked(editor)).toEqual(['xabc'])
  })

  it('measures only the tables a change is in', async () => {
    editor = createEditor({
      type: 'doc',
      content: [
        paragraph('text'),
        table(row(exact, cell('abc'), cell('a'))),
        table(row(exact, cell('defg'), cell('d'))),
      ],
    })
    await measured()

    expect(marked(editor)).toEqual(['abc', 'defg'])

    const [first, second] = Array.from(editor.view.dom.querySelectorAll('table'))

    // Outside any table, also before them, so their positions move.
    reads.length = 0
    editor.commands.insertContentAt(1, 'more ')
    await measured()

    expect(reads).toEqual([])
    expect(marked(editor)).toEqual(['abc', 'defg'])

    // In the first table.
    editor.commands.insertContentAt(editor.state.doc.firstChild!.nodeSize + 4, 'x')
    await measured()

    expect(reads.length).toBeGreaterThan(0)
    expect(reads.every(element => first.contains(element))).toBe(true)
    expect(reads.some(element => second.contains(element))).toBe(false)
    expect(marked(editor)).toEqual(['xabc', 'defg'])
  })

  it('marks both copies of a table node that is in the document twice', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    const tableNode = editor.state.doc.firstChild!

    editor.view.dispatch(editor.state.tr.insert(editor.state.doc.content.size, tableNode))
    await measured()

    expect(marked(editor)).toEqual(['abc', 'abc'])

    // The copy is measured on its own, so a change of its size is seen too.
    const wrappers = editor.view.dom.querySelectorAll('[data-tt-cell-content]')

    expect(observers[0].observed.has(wrappers[1])).toBe(true)

    // Deleting the copy stops watching it.
    editor.view.dispatch(editor.state.tr.delete(tableNode.nodeSize, 2 * tableNode.nodeSize))
    await measured()

    // Which of the two elements stays is the view's choice, as both show the same node.
    const [kept] = editor.view.dom.querySelectorAll('[data-tt-cell-content]')
    const removed = kept === wrappers[0] ? wrappers[1] : wrappers[0]

    expect(observers[0].observed.has(kept)).toBe(true)
    expect(observers[0].observed.has(removed)).toBe(false)
  })

  it('measures a table again that is drawn anew with the same node, as after an undo', async () => {
    editor = createEditor({
      type: 'doc',
      content: [paragraph('text'), table(row(exact, cell('abc')))],
    })
    await measured()

    expect(marked(editor)).toEqual(['abc'])

    const size = editor.state.doc.firstChild!.nodeSize

    editor.commands.deleteRange({ from: size, to: editor.state.doc.content.size })
    await measured()

    expect(marked(editor)).toEqual([])

    // The row is taller where the table comes back.
    clipHeight = '80px'
    editor.commands.undo()
    await measured()

    expect(marked(editor)).toEqual([])
    expect(
      observers[0].observed.has(editor.view.dom.querySelector('[data-tt-cell-content]')!),
    ).toBe(true)
  })

  it('does not measure again when the observer first reports the elements it watches', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()
    observers[0].report()
    await measured()

    // A new paragraph in the cell is a new element to watch.
    editor.commands.setTextSelection(5)
    editor.commands.splitBlock()
    await measured()

    reads.length = 0
    observers[0].report()
    await measured()

    expect(reads).toEqual([])
  })

  it('reads no cell of a table without exact rows', async () => {
    editor = createEditor(
      doc(row(null, cell('abc')), row({ rule: 'atLeast', value: 48 }, cell('d'))),
    )
    await measured()

    expect(reads.some(element => element.tagName === 'TD' || element.closest('td'))).toBe(false)
    expect(marked(editor)).toEqual([])
  })

  it('never reaches the HTML', async () => {
    editor = createEditor(doc(row(exact, cell('abc'))))
    await measured()

    expect(marked(editor)).toEqual(['abc'])
    expect(editor.getHTML()).not.toContain('data-tt-clipped')
  })
})
