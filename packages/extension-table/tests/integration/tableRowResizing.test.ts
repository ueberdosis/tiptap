import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import {
  draggedRowHeight,
  rowResizingPluginKey,
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from '@tiptap/extension-table'
import type { Transaction } from '@tiptap/pm/state'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { columnResizingPluginKey } from '@tiptap/pm/tables'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

// jsdom lays nothing out, so every cell and row is given the same 40px tall box.
const ROW_HEIGHT = 40

// `rowResizable: null` leaves the option out, so Table uses its default.
const createEditor = (
  row: string,
  rowResizable: boolean | null = true,
  clipToRowHeight = false,
  rowResizeBelowContent = false,
  editable = true,
) => {
  const element = document.createElement('div')

  document.body.appendChild(element)

  return new Editor({
    element,
    editable,
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Table.configure(rowResizable === null ? {} : { rowResizable }),
      TableRow,
      TableCell.configure({ clipToRowHeight }),
      TableHeader.configure({ clipToRowHeight }),
    ],
    content: `<table${rowResizeBelowContent ? ' data-tt-row-resize-below-content' : ''}><tbody>${row}<tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table>`,
  })
}

const mouse = (target: EventTarget, type: string, clientY: number, buttons = 0) =>
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientY, buttons }))

const drag = (editor: Editor, toY: number) => {
  const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

  mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)
  mouse(paragraph, 'mousedown', ROW_HEIGHT - 2, 1)
  mouse(window, 'mousemove', toY, 1)
}

const firstRowHeight = (editor: Editor) => editor.state.doc.firstChild?.firstChild?.attrs.rowHeight

describe('row resizing', () => {
  let editor: Editor | undefined

  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 100, height: ROW_HEIGHT }),
    )
  })

  afterEach(() => {
    editor?.destroy()
    editor = undefined
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('shows a handle in each cell of the row when the pointer is at its bottom edge', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    mouse(editor.view.dom.querySelector('td p') as HTMLElement, 'mousemove', ROW_HEIGHT - 2)

    const handles = editor.view.dom.querySelectorAll('tr:first-child .row-resize-handle')

    expect(handles).toHaveLength(2)
    expect(editor.view.dom.classList.contains('row-resize-cursor')).toBe(true)
  })

  it('shows no handle away from the bottom edge', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    mouse(editor.view.dom.querySelector('td p') as HTMLElement, 'mousemove', 10)

    expect(editor.view.dom.querySelector('.row-resize-handle')).toBeNull()
  })

  it('finds the edge from both sides, so the line drawn on it can be grabbed', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    // The cells `a` and `b` of the first row, `c` of the second.
    const [a, b, c] = editor.view.dom.querySelectorAll('td p')
    const firstRowHandles = () =>
      editor!.view.dom.querySelectorAll('tr:first-child .row-resize-handle')

    // Just below the first row's bottom edge, still over its cell.
    mouse(a, 'mousemove', ROW_HEIGHT + 2)
    expect(firstRowHandles()).toHaveLength(2)

    // In the top pixels of the cell below the edge.
    mouse(c, 'mousemove', 2)
    expect(firstRowHandles()).toHaveLength(2)

    // The table's top border is not the edge of a row.
    mouse(b, 'mousemove', 2)
    expect(editor.view.dom.querySelector('.row-resize-handle')).toBeNull()
  })

  it('shows the dragged height while dragging and writes it on release', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)

    const row = editor.view.dom.querySelector('tr') as HTMLElement

    expect(row.getAttribute('data-tt-row-resize-preview')).toBe('atLeast')
    expect(editor.view.dom.style.getPropertyValue('--tt-table-row-resize-height')).toBe('62px')
    expect(document.querySelector('style[data-tiptap-style-table-row-resizing]')).not.toBeNull()
    expect(firstRowHeight(editor)).toBeNull()

    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
    expect(editor.view.dom.querySelector('tr[data-tt-row-resize-preview]')).toBeNull()
    expect(editor.view.dom.style.getPropertyValue('--tt-table-row-resize-height')).toBe('')
  })

  it('keeps the row as it is when the drag ends where it started', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="atLeast" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>',
    )

    const before = editor.getHTML()

    // Away and back to where the drag started.
    drag(editor, ROW_HEIGHT + 2)
    mouse(window, 'mousemove', ROW_HEIGHT - 2, 1)
    mouse(window, 'mouseup', ROW_HEIGHT - 2)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 40 })
    expect(editor.getHTML()).toBe(before)
    expect((editor.view.dom.querySelector('tr') as HTMLElement).style.height).toBe('40px')
  })

  it('keeps an exact row exact', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>',
    )

    drag(editor, ROW_HEIGHT - 12)
    mouse(window, 'mouseup', ROW_HEIGHT - 12)

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: 30 })
  })

  it('writes nothing for a click on the handle', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT - 2)
    mouse(window, 'mouseup', ROW_HEIGHT - 2)

    expect(firstRowHeight(editor)).toBeNull()
  })

  it('gives a row its height from the content back on a double click on the handle', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>',
    )
    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    // A double click is two clicks, then the double click itself.
    drag(editor, ROW_HEIGHT - 2)
    mouse(window, 'mouseup', ROW_HEIGHT - 2)
    drag(editor, ROW_HEIGHT - 2)
    mouse(window, 'mouseup', ROW_HEIGHT - 2)
    mouse(paragraph, 'dblclick', ROW_HEIGHT - 2)

    expect(firstRowHeight(editor)).toBeNull()
  })

  it('changes nothing for a double click away from the handle', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>',
    )
    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    mouse(paragraph, 'mousemove', 10)
    mouse(paragraph, 'dblclick', 10)

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: 40 })
  })

  it('is off by default', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>', null)

    mouse(editor.view.dom.querySelector('td p') as HTMLElement, 'mousemove', ROW_HEIGHT - 2)

    expect(editor.view.dom.querySelector('.row-resize-handle')).toBeNull()
  })

  it('resizes rows of an editor that was read-only when it was created, once it is editable', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>', true, false, false, false)
    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)

    expect(editor.view.dom.querySelector('.row-resize-handle')).toBeNull()

    editor.setEditable(true)
    drag(editor, ROW_HEIGHT + 20)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('takes the handle away when the editor becomes read-only', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    mouse(editor.view.dom.querySelector('td p') as HTMLElement, 'mousemove', ROW_HEIGHT - 2)
    editor.setEditable(false)

    expect(editor.view.dom.querySelector('.row-resize-handle')).toBeNull()
    expect(editor.view.dom.classList.contains('row-resize-cursor')).toBe(false)
  })

  it('cancels the drag when the editor becomes read-only mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')
    const removeListener = vi.spyOn(window, 'removeEventListener')

    drag(editor, ROW_HEIGHT + 20)
    editor.setEditable(false)

    expect(rowResizingPluginKey.getState(editor.state)).toEqual({ activeRow: -1, dragging: null })
    expect(editor.view.dom.querySelector('tr[data-tt-row-resize-preview]')).toBeNull()
    expect(editor.view.dom.style.getPropertyValue('--tt-table-row-resize-height')).toBe('')
    expect(removeListener).toHaveBeenCalledWith('mouseup', expect.any(Function))
    expect(removeListener).toHaveBeenCalledWith('mousemove', expect.any(Function))

    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toBeNull()
  })

  it('writes no height when the editor is read-only at the release', () => {
    let editable = true
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ rowResizable: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: '<table><tbody><tr><td><p>a</p></td></tr></tbody></table>',
      editorProps: { editable: () => editable },
    })

    drag(editor, ROW_HEIGHT + 20)
    // Changes the view's `editable` without an update, so only the release sees it.
    editable = false
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toBeNull()
    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
  })

  it('gives the height to the dragged row when a row is inserted above it mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)

    const inserted = editor.schema.nodes.tableRow.create(null, [
      editor.schema.nodes.tableCell.createAndFill()!,
      editor.schema.nodes.tableCell.createAndFill()!,
    ])

    editor.view.dispatch(editor.state.tr.insert(1, inserted))
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    const rows = editor.state.doc.firstChild!.content.content

    expect(rows[0].attrs.rowHeight).toBeNull()
    expect(rows[1].textContent).toBe('ab')
    expect(rows[1].attrs.rowHeight).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('goes on with the drag when the attributes of the dragged row change mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')
    editor.commands.setTextSelection(3)

    drag(editor, ROW_HEIGHT + 20)
    editor.commands.updateAttributes('tableRow', { rowHeight: { rule: 'atLeast', value: 10 } })

    expect(rowResizingPluginKey.getState(editor.state)?.activeRow).toBe(1)

    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('ends the drag when the dragged row is deleted mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)

    const firstRow = editor.state.doc.firstChild!.firstChild!

    editor.view.dispatch(editor.state.tr.delete(1, 1 + firstRow.nodeSize))

    expect(rowResizingPluginKey.getState(editor.state)).toEqual({ activeRow: -1, dragging: null })

    mouse(window, 'mousemove', ROW_HEIGHT + 30, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 30)

    const rows = editor.state.doc.firstChild!.content.content

    expect(rows).toHaveLength(1)
    expect(rows[0].textContent).toBe('cd')
    expect(rows[0].attrs.rowHeight).toBeNull()
    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
  })

  it('does not go on with the drag of a deleted row on another row', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)

    const firstRow = editor.state.doc.firstChild!.firstChild!

    editor.view.dispatch(editor.state.tr.delete(1, 1 + firstRow.nodeSize))

    // Still pressed, over the edge of the row that is left.
    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2, 1)
    mouse(window, 'mousemove', ROW_HEIGHT + 30, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 30)

    expect(firstRowHeight(editor)).toBeNull()
    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
  })

  it('does not start a drag with another button than the main one', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)
    paragraph.dispatchEvent(
      new MouseEvent('mousedown', { bubbles: true, clientY: ROW_HEIGHT - 2, button: 2 }),
    )
    mouse(window, 'mousemove', ROW_HEIGHT + 20, 2)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toBeNull()
  })

  it('writes nothing for a click that moves the pointer by a pixel', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT - 1)
    mouse(window, 'mouseup', ROW_HEIGHT - 1)

    expect(firstRowHeight(editor)).toBeNull()
  })

  it('stops listening to the window when the editor is destroyed mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    const removed = vi.spyOn(window, 'removeEventListener')
    // After `destroy()`, `editor.view` is a stand-in. A leaked listener calls the real view.
    const view = editor.view
    const dispatched = vi.spyOn(view, 'dispatch')

    drag(editor, ROW_HEIGHT + 20)
    editor.destroy()

    const events = removed.mock.calls.map(([type]) => type)

    expect(events).toContain('mousemove')
    expect(events).toContain('mouseup')

    dispatched.mockClear()
    mouse(window, 'mousemove', ROW_HEIGHT + 30, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 30)

    expect(dispatched).not.toHaveBeenCalled()
  })

  it('goes on with the drag when a plugin is registered mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)
    // Reconfiguring the state destroys the plugin views and creates them again.
    editor.registerPlugin(new Plugin({ key: new PluginKey('other'), view: () => ({}) }))
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
    expect(editor.view.dom.querySelector('tr[data-tt-row-resize-preview]')).toBeNull()
  })

  it('ends the drag when row resizing is removed mid-drag, also when it comes back', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    const plugin = editor.state.plugins.find(({ spec }) => spec.key === rowResizingPluginKey)!

    drag(editor, ROW_HEIGHT + 20)
    editor.unregisterPlugin(rowResizingPluginKey)
    editor.registerPlugin(plugin)

    const dispatched = vi.spyOn(editor.view, 'dispatch')

    mouse(window, 'mousemove', ROW_HEIGHT + 30, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 30)

    expect(dispatched).not.toHaveBeenCalled()
    expect(firstRowHeight(editor)).toBeNull()
  })

  it('ends the drag when the pointer was released outside the window', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)
    // No mouseup reaches the page, the next move has no button pressed.
    mouse(window, 'mousemove', ROW_HEIGHT + 20, 0)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })

    mouse(window, 'mousemove', ROW_HEIGHT + 40, 0)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('ends a drag released outside the window where the button was last held', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)
    // The pointer comes back in lower down, with the button already released.
    mouse(window, 'mousemove', ROW_HEIGHT + 60, 0)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('does not drag or reset the row of a stale handle when the press is away from the edge', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>',
    )
    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    // The handle shows, then the content scrolls under the still pointer.
    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)
    mouse(paragraph, 'mousedown', 20, 1)

    expect(rowResizingPluginKey.getState(editor.state)).toEqual({ activeRow: -1, dragging: null })
    // The press takes the stale handle and cursor away, without waiting for a move.
    expect(editor.view.dom.querySelector('.row-resize-handle')).toBeNull()
    expect(editor.view.dom.classList.contains('row-resize-cursor')).toBe(false)

    // On the paragraph, so it also ends the cell selection the press started.
    mouse(paragraph, 'mouseup', 20)
    mouse(paragraph, 'dblclick', 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: 40 })
  })

  it('does not drag or reset the row of a stale handle when a transaction filter keeps it', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>',
    )
    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement
    let keepHandle = false

    editor.registerPlugin(
      new Plugin({
        filterTransaction: tr =>
          !keepHandle || tr.getMeta(rowResizingPluginKey)?.setActiveRow === undefined,
      }),
    )

    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)
    keepHandle = true
    mouse(paragraph, 'mousedown', 20, 1)

    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()

    mouse(paragraph, 'mouseup', 20)
    mouse(paragraph, 'dblclick', 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: 40 })
  })

  it('takes the nearer edge when the zones of both edges reach the pointer', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ rowResizable: true, handleWidth: 25 }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table>',
    })

    // 18px below the second row's top edge and 22px above its bottom edge.
    mouse(editor.view.dom.querySelectorAll('td p')[2], 'mousemove', 18)

    // The first row, whose bottom edge is the second row's top edge, at position 1.
    expect(rowResizingPluginKey.getState(editor.state)?.activeRow).toBe(1)
  })

  it('stops listening to the window when a transaction listener deletes the row as the drag starts', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    const current = editor
    const deleteFirstRow = () => {
      const row = current.state.doc.firstChild!.firstChild!

      if (row.textContent === 'ab' && rowResizingPluginKey.getState(current.state)?.dragging) {
        current.view.dispatch(current.state.tr.delete(1, 1 + row.nodeSize))
      }
    }

    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    editor.on('transaction', deleteFirstRow)
    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)
    mouse(paragraph, 'mousedown', ROW_HEIGHT - 2, 1)
    editor.off('transaction', deleteFirstRow)

    expect(editor.state.doc.firstChild!.childCount).toBe(1)

    // Still pressed, over the edge of the row that is left.
    mouse(editor.view.dom.querySelector('td p') as HTMLElement, 'mousemove', ROW_HEIGHT - 2, 1)
    mouse(window, 'mousemove', ROW_HEIGHT + 30, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 30)

    expect(firstRowHeight(editor)).toBeNull()
  })

  it('draws the handle on every cell that ends in the row, also one that spans into it', () => {
    editor = createEditor(
      '<tr><td rowspan="2"><p>a</p></td><td><p>b</p></td></tr><tr><td><p>e</p></td></tr>',
    )

    // The bottom edge of `b` is the first row's: `a` goes on below it.
    const [a, b] = editor.view.dom.querySelectorAll('td p')

    mouse(b, 'mousemove', ROW_HEIGHT - 2)
    expect(editor.view.dom.querySelectorAll('.row-resize-handle')).toHaveLength(1)

    // The bottom edge of `a` is the second row's, which `a` and `e` end in.
    mouse(a, 'mousemove', ROW_HEIGHT - 2)
    expect(editor.view.dom.querySelectorAll('.row-resize-handle')).toHaveLength(2)

    mouse(a, 'mousedown', ROW_HEIGHT - 2, 1)
    mouse(window, 'mousemove', ROW_HEIGHT + 20, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    const rows = editor.state.doc.firstChild!.content.content

    expect(rows.map(row => row.attrs.rowHeight)).toEqual([
      null,
      { rule: 'atLeast', value: 62 },
      null,
    ])
  })

  it('resizes the row of a nested table, not the row around it', () => {
    editor = createEditor(
      '<tr><td><table><tbody><tr><td><p>inner</p></td></tr></tbody></table></td>' +
        '<td><p>b</p></td></tr>',
    )

    const inner = editor.view.dom.querySelector('td td p') as HTMLElement

    mouse(inner, 'mousemove', ROW_HEIGHT - 2)
    mouse(inner, 'mousedown', ROW_HEIGHT - 2, 1)
    mouse(window, 'mousemove', ROW_HEIGHT + 20, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    const outerRow = editor.state.doc.firstChild!.firstChild!
    const innerRow = outerRow.firstChild!.firstChild!.firstChild!

    expect(outerRow.attrs.rowHeight).toBeNull()
    expect(innerRow.attrs.rowHeight).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('adds no stylesheet with injectCSS turned off, and still writes the height', () => {
    document.querySelector('style[data-tiptap-style-table-row-resizing]')?.remove()

    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      injectCSS: false,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ rowResizable: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: '<table><tbody><tr><td><p>a</p></td></tr></tbody></table>',
    })

    drag(editor, ROW_HEIGHT + 20)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(document.querySelector('style[data-tiptap-style-table-row-resizing]')).toBeNull()
    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('lets a growing row show its content while it grows, over an exact height from a stylesheet', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    const style = document.querySelector('style[data-tiptap-style-table-row-resizing]')

    expect(style?.textContent).toContain('[data-tt-row-resize-preview="atLeast"]')
    expect(style?.textContent).toContain('--tt-table-row-exact-height: none !important')
  })

  it('ends the drag when a transaction filter rejects the height', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')
    editor.registerPlugin(new Plugin({ filterTransaction: tr => !tr.docChanged }))

    drag(editor, ROW_HEIGHT + 20)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toBeNull()
    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(editor.view.dom.querySelector('tr[data-tt-row-resize-preview]')).toBeNull()

    // The next press starts a drag again.
    drag(editor, ROW_HEIGHT + 30)

    expect(rowResizingPluginKey.getState(editor.state)?.dragging).not.toBeNull()
  })

  it('recovers from a transaction filter that rejects the end of the drag once', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    let locked = true

    editor.registerPlugin(
      new Plugin({
        filterTransaction: tr =>
          !(locked && tr.getMeta(rowResizingPluginKey)?.setDragging === null),
      }),
    )

    drag(editor, ROW_HEIGHT + 20)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    // The end was rejected, so the drag and its preview are still there.
    expect(rowResizingPluginKey.getState(editor.state)?.dragging).not.toBeNull()

    locked = false

    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    mouse(paragraph, 'mousemove', 10)

    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(editor.view.dom.querySelector('tr[data-tt-row-resize-preview]')).toBeNull()

    drag(editor, ROW_HEIGHT + 30)
    mouse(window, 'mouseup', ROW_HEIGHT + 30)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 72 })
  })

  it('ends a drag whose end was rejected on the next press', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    let locked = true

    editor.registerPlugin(
      new Plugin({
        filterTransaction: tr =>
          !(locked && tr.getMeta(rowResizingPluginKey)?.setDragging === null),
      }),
    )

    drag(editor, ROW_HEIGHT + 20)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)
    locked = false

    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    mouse(paragraph, 'mousedown', ROW_HEIGHT - 2, 1)
    mouse(window, 'mousemove', ROW_HEIGHT + 30, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 30)

    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 72 })
  })

  it('stops listening to the window when a transaction filter rejects the start of the drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    let rejectStart = true

    editor.registerPlugin(
      new Plugin({
        filterTransaction: tr => !(rejectStart && tr.getMeta(rowResizingPluginKey)?.setDragging),
      }),
    )

    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)

    const press = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      clientY: ROW_HEIGHT - 2,
      buttons: 1,
    })

    paragraph.dispatchEvent(press)
    rejectStart = false

    // The press was on the handle, so it starts no selection either.
    expect(press.defaultPrevented).toBe(true)

    mouse(window, 'mousemove', ROW_HEIGHT + 20, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(firstRowHeight(editor)).toBeNull()
  })

  it('writes the height to the dragged row when a transaction listener changes the document as the drag ends', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    const current = editor
    const insertRowAbove = ({ transaction }: { transaction: Transaction }) => {
      const meta = transaction.getMeta(rowResizingPluginKey)

      if (meta && 'setDragging' in meta && meta.setDragging === null) {
        current.off('transaction', insertRowAbove)

        const row = current.schema.nodes.tableRow.create(null, [
          current.schema.nodes.tableCell.createAndFill()!,
          current.schema.nodes.tableCell.createAndFill()!,
        ])

        current.view.dispatch(current.state.tr.insert(1, row))
      }
    }

    drag(editor, ROW_HEIGHT + 20)
    editor.on('transaction', insertRowAbove)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    const rows = editor.state.doc.firstChild!.content.content

    expect(rows.map(row => row.textContent)).toEqual(['', 'ab', 'cd'])
    expect(rows[0].attrs.rowHeight).toBeNull()
    expect(rows[1].attrs.rowHeight).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('draws no handle for a missing cell of a short row', () => {
    const element = document.createElement('div')
    const cellRow = (...texts: string[]) => ({
      type: 'tableRow',
      content: texts.map(text => ({
        type: 'tableCell',
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
      })),
    })

    document.body.appendChild(element)
    // Loaded content is not repaired, so the second row stays short.
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ rowResizable: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: {
        type: 'doc',
        content: [{ type: 'table', content: [cellRow('a', 'b'), cellRow('c')] }],
      },
    })

    const rows = editor.view.dom.querySelectorAll('tr')

    mouse(rows[1].querySelector('p') as HTMLElement, 'mousemove', ROW_HEIGHT - 2)

    expect(rows[0].querySelector('.row-resize-handle')).toBeNull()
    expect(rows[1].querySelectorAll('.row-resize-handle')).toHaveLength(1)
  })

  it('goes on with the drag when a cell is inserted at the start of the dragged row', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)

    const cell = editor.schema.nodes.tableCell.createAndFill()!

    // The first row starts at 1, so its first cell at 2.
    editor.view.dispatch(editor.state.tr.insert(2, cell))
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('does not take the top edge of the first row, which resizes nothing', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ rowResizable: true, handleWidth: 25 }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: '<table><tbody><tr><td><p>a</p></td></tr></tbody></table>',
    })

    // 18px below the top edge and 22px above the bottom edge of the first row.
    mouse(editor.view.dom.querySelector('td p') as HTMLElement, 'mousemove', 18)

    expect(rowResizingPluginKey.getState(editor.state)?.activeRow).toBe(1)
  })

  it('ends the drag only when the main button is released', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>')

    drag(editor, ROW_HEIGHT + 20)
    window.dispatchEvent(
      new MouseEvent('mouseup', { bubbles: true, clientY: ROW_HEIGHT + 20, button: 2, buttons: 1 }),
    )

    expect(firstRowHeight(editor)).toBeNull()
    expect(rowResizingPluginKey.getState(editor.state)?.dragging).not.toBeNull()

    // Only the right button held: the main one was released outside the window.
    mouse(window, 'mousemove', ROW_HEIGHT + 40, 2)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 62 })
  })

  it('does not reset the row of a stale handle on a double click away from the edge', () => {
    editor = createEditor(
      '<tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>',
    )
    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement

    // The handle shows, then the content scrolls under the still pointer.
    mouse(paragraph, 'mousemove', ROW_HEIGHT - 2)

    expect(rowResizingPluginKey.getState(editor.state)?.activeRow).toBe(1)

    mouse(paragraph, 'dblclick', 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: 40 })
  })

  it('leaves the drag to the column when the pointer is on the corner of a cell', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ resizable: true, rowResizable: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table>',
    })

    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement
    const corner = { bubbles: true, cancelable: true, clientX: 98, clientY: ROW_HEIGHT - 2 }

    paragraph.dispatchEvent(new MouseEvent('mousemove', corner))
    // The column's handle needs `posAtCoords`, which finds nothing without a layout.
    editor.view.dispatch(editor.state.tr.setMeta(columnResizingPluginKey, { setHandle: 2 }))
    paragraph.dispatchEvent(new MouseEvent('mousedown', { ...corner, buttons: 1 }))

    expect(columnResizingPluginKey.getState(editor.state)?.dragging).toBeTruthy()
    expect(rowResizingPluginKey.getState(editor.state)?.dragging).toBeNull()

    mouse(window, 'mousemove', ROW_HEIGHT + 20, 1)
    mouse(window, 'mouseup', ROW_HEIGHT + 20)

    expect(firstRowHeight(editor)).toBeNull()
  })

  it('leaves a double click on the corner of a cell to the column', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table.configure({ resizable: true, rowResizable: true }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content:
        '<table><tbody><tr data-tt-height-rule="exact" style="height: 40px"><td><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table>',
    })

    const paragraph = editor.view.dom.querySelector('td p') as HTMLElement
    const corner = { bubbles: true, cancelable: true, clientX: 98, clientY: ROW_HEIGHT - 2 }

    paragraph.dispatchEvent(new MouseEvent('mousemove', corner))
    // The column's handle needs `posAtCoords`, which finds nothing without a layout.
    editor.view.dispatch(editor.state.tr.setMeta(columnResizingPluginKey, { setHandle: 2 }))
    paragraph.dispatchEvent(new MouseEvent('dblclick', corner))

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: ROW_HEIGHT })
  })
})

describe('draggedRowHeight', () => {
  it.each([
    [null, 50, { rule: 'atLeast', value: 50 }],
    [{ rule: 'auto' }, 50, { rule: 'atLeast', value: 50 }],
    [{ rule: 'atLeast', value: 20 }, 50.4, { rule: 'atLeast', value: 50 }],
    [{ rule: 'exact', value: 20 }, 50, { rule: 'exact', value: 50 }],
    [{ rule: 'exact', value: 20 }, 2, { rule: 'exact', value: 10 }],
  ])('turns %j dragged to %d into %j', (current, height, expected) => {
    expect(draggedRowHeight(current, height)).toEqual(expected)
  })

  it.each([
    [null, 20, 30, { rule: 'exact', value: 20 }],
    [{ rule: 'atLeast', value: 50 }, 20, 30, { rule: 'exact', value: 20 }],
    [null, 35, 30, { rule: 'atLeast', value: 35 }],
    // Within a pixel of the content, which `scrollHeight` rounds.
    [null, 29.6, 30, { rule: 'atLeast', value: 30 }],
  ])(
    'turns %j dragged to %d with content %d high into %j',
    (current, height, contentHeight, expected) => {
      expect(draggedRowHeight(current, height, contentHeight)).toEqual(expected)
    },
  )
})

describe('row resizing below the content', () => {
  let editor: Editor | undefined

  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 100, height: ROW_HEIGHT }),
    )
    // The content of every cell needs 30px.
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 30,
    })
  })

  afterEach(() => {
    editor?.destroy()
    editor = undefined
    document.body.innerHTML = ''
    vi.restoreAllMocks()
    delete (HTMLElement.prototype as { scrollHeight?: number }).scrollHeight
  })

  it('makes a row exact when it is dragged below its content, and shows it clipped', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>', true, true, true)

    drag(editor, ROW_HEIGHT - 20)

    const row = editor.view.dom.querySelector('tr') as HTMLElement

    expect(row.getAttribute('data-tt-row-resize-preview')).toBe('exact')

    mouse(window, 'mouseup', ROW_HEIGHT - 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: 22 })
  })

  it('keeps at least when rowResizeBelowContent is turned off mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>', true, true, true)

    drag(editor, ROW_HEIGHT - 20)
    editor.commands.setRowResizeBelowContent(false)

    const row = editor.view.dom.querySelector('tr') as HTMLElement

    expect(row.getAttribute('data-tt-row-resize-preview')).toBe('atLeast')

    mouse(window, 'mouseup', ROW_HEIGHT - 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 22 })
  })

  it('makes a row exact when rowResizeBelowContent is turned on mid-drag', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>', true, true, false)

    drag(editor, ROW_HEIGHT - 20)
    editor.commands.setRowResizeBelowContent(true)
    mouse(window, 'mouseup', ROW_HEIGHT - 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'exact', value: 22 })
  })

  it('keeps at least when the row stays taller than its content', () => {
    editor = createEditor('<tr><td><p>a</p></td><td><p>b</p></td></tr>', true, true, true)

    drag(editor, ROW_HEIGHT - 5)
    mouse(window, 'mouseup', ROW_HEIGHT - 5)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 37 })
  })

  it.each([
    ['the table does not allow it', true, false],
    ['the cells do not clip', false, true],
  ])('keeps at least, as in Word, when %s', (_, clipToRowHeight, belowContent) => {
    editor = createEditor(
      '<tr><td><p>a</p></td><td><p>b</p></td></tr>',
      true,
      clipToRowHeight,
      belowContent,
    )

    drag(editor, ROW_HEIGHT - 20)
    mouse(window, 'mouseup', ROW_HEIGHT - 20)

    expect(firstRowHeight(editor)).toEqual({ rule: 'atLeast', value: 22 })
  })
})
