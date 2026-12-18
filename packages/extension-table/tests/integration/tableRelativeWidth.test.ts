import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { columnResizingPluginKey } from '@tiptap/pm/tables'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

const createEditor = (content: string, resizable = false) =>
  new Editor({
    element: document.createElement('div'),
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

// Another extension may give the table a `style` attribute.
const StyledTable = Table.extend({
  addAttributes() {
    return { ...this.parent?.(), style: { default: null } }
  },
})

const createStyledEditor = (attrs: Record<string, unknown>, resizable = false) =>
  new Editor({
    element: document.createElement('div'),
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      StyledTable.configure({ resizable }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content: {
      type: 'doc',
      content: [
        {
          type: 'table',
          attrs,
          content: [
            {
              type: 'tableRow',
              content: [100, 300].map(width => ({
                type: 'tableCell',
                attrs: { colwidth: [width] },
                content: [{ type: 'paragraph' }],
              })),
            },
          ],
        },
      ],
    },
  })

const row = '<tr><td colwidth="100"><p>a</p></td><td colwidth="300"><p>b</p></td></tr>'

describe('relative table width', () => {
  let editor: Editor | undefined

  afterEach(() => {
    vi.restoreAllMocks()
    editor?.destroy()
    editor = undefined
  })

  it('keeps tables without a width as they are', () => {
    editor = createEditor(`<table><tbody>${row}</tbody></table>`)

    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBeNull()
    expect(editor.getHTML()).toContain('<table style="width: 400px;">')
    expect(editor.getHTML()).toContain('<col style="width: 100px;"><col style="width: 300px;">')
  })

  it.each([
    ['a style', '<table style="width: 50%">', 50],
    ['the width attribute', '<table width="100%">', 100],
    ['a pixel width', '<table style="width: 600px">', null],
  ])('parses the width from %s', (_, tag, width) => {
    editor = createEditor(`${tag}<tbody>${row}</tbody></table>`)

    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(width)
  })

  it('renders the stored column widths as proportions', () => {
    editor = createEditor(`<table style="width: 80%"><tbody>${row}</tbody></table>`)

    const html = editor.getHTML()

    expect(html).toContain('<table style="width: 80%; min-width: 50px;">')
    expect(html).toContain('<col style="width: 25%;"><col style="width: 75%;">')
  })

  it('round-trips the width through HTML', () => {
    editor = createEditor(`<table style="width: 80%"><tbody>${row}</tbody></table>`)

    const html = editor.getHTML()

    editor.commands.setContent(html)

    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(80)
    expect(editor.getHTML()).toBe(html)
  })

  it.each([false, true])('renders the width in the editor with resizable: %s', resizable => {
    editor = createEditor(`<table style="width: 80%"><tbody>${row}</tbody></table>`, resizable)

    const table = editor.view.dom.querySelector('table') as HTMLTableElement
    const cols = Array.from(table.querySelectorAll('col')).map(col => col.style.width)

    expect(table.style.width).toBe('80%')
    expect(cols).toEqual(['25%', '75%'])
  })

  it('follows a change of the width in the editor', () => {
    editor = createEditor(`<table><tbody>${row}</tbody></table>`, true)

    editor.commands.command(({ tr }) => {
      tr.setNodeAttribute(0, 'relativeWidth', 100)

      return true
    })

    const table = editor.view.dom.querySelector('table') as HTMLTableElement

    expect(table.style.width).toBe('100%')
    expect(table.querySelector('col')?.style.width).toBe('25%')
  })

  it('gives an inserted column the average width of the others', () => {
    editor = createEditor(`<table style="width: 100%"><tbody>${row}</tbody></table>`)
    editor.commands.setTextSelection(3)

    editor.commands.addColumnAfter()

    expect(editor.getHTML()).toContain(
      // 100 and 300 stored, so the new column counts as 200.
      '<col style="width: 16.6667%;"><col style="width: 33.3333%;"><col style="width: 50%;">',
    )
  })

  it('inserts a table with a width', () => {
    editor = createEditor('<p></p>')

    editor.commands.insertTable({ rows: 2, cols: 4, width: 100 })

    const table = editor.state.doc.firstChild

    expect(table?.type.name).toBe('table')
    expect(table?.attrs.relativeWidth).toBe(100)
    expect(editor.getHTML()).toContain('<col style="width: 25%;">')
  })

  it('inserts a table without a width by default', () => {
    editor = createEditor('<p></p>')

    editor.commands.insertTable({ rows: 2, cols: 2 })

    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBeNull()
  })

  it('keeps the width in the HTML of a table with a style of its own', () => {
    editor = createStyledEditor({ relativeWidth: 50, style: 'color: red' })

    const html = editor.getHTML()

    expect(html).toContain('<table style="color: red; width: 50%; min-width: 50px;">')

    editor.commands.setContent(html)

    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(50)
  })

  it('does not take a min-width in the style for a width', () => {
    editor = createStyledEditor({ relativeWidth: 50, style: 'min-width: 100px' }, true)

    const table = editor.view.dom.querySelector('table') as HTMLTableElement

    expect(table.style.width).toBe('50%')
    expect(editor.getHTML()).toContain('width: 50%')
  })

  it('leaves a pixel width that another extension stores as width alone', () => {
    const PixelTable = Table.extend({
      addAttributes() {
        return { ...this.parent?.(), width: { default: null } }
      },
    })

    editor = new Editor({
      element: document.createElement('div'),
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        PixelTable,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'table',
            attrs: { width: 320 },
            content: [
              {
                type: 'tableRow',
                content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }],
              },
            ],
          },
        ],
      },
    })

    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBeNull()
    expect(editor.view.dom.querySelector('table')!.style.width).not.toBe('320%')
    expect(editor.getHTML()).not.toContain('320%')
  })

  it.each(['50%', '500px', 0, -10])('ignores the width %s that is not a positive number', width => {
    editor = createStyledEditor({ relativeWidth: width })

    const html = editor.getHTML()

    expect(html).toContain('<table style="width: 400px;">')
    expect(html).toContain('<col style="width: 100px;"><col style="width: 300px;">')
  })

  it('does not resize a relative table in pixels when it cannot measure it', () => {
    // The test DOM has no layout, so the container is 0 pixels wide.
    editor = createEditor(`<table style="width: 80%"><tbody>${row}</tbody></table>`, true)

    const { view } = editor
    const window = view.dom.ownerDocument.defaultView!

    view.dispatch(view.state.tr.setMeta(columnResizingPluginKey, { setHandle: 2 }))
    view.dom
      .querySelector('td')!
      .dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, clientX: 100 }))
    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    expect(editor.state.doc.firstChild?.firstChild?.firstChild?.attrs.colwidth).toEqual([100])
    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(80)
  })

  it('renders a table with a width in its own style at its relative width', () => {
    editor = createStyledEditor({ relativeWidth: 50, style: 'width: 300px' }, true)

    const table = editor.view.dom.querySelector('table') as HTMLTableElement

    expect(table.style.width).toBe('50%')
    // The relative width comes after the style's, so it wins in the HTML too.
    expect(editor.getHTML()).toContain('<table style="width: 50%; min-width: 50px;">')
  })

  it('keeps the relative look of a table with a width in its own style through the HTML', () => {
    editor = createStyledEditor({ relativeWidth: 50, style: 'width: 300px' })
    editor.commands.setContent(editor.getHTML())

    const table = editor.view.dom.querySelector('table') as HTMLTableElement

    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(50)
    expect(table.style.width).toBe('50%')
  })

  it('resizes a table with a width in its own style relatively', () => {
    editor = createStyledEditor({ relativeWidth: 50, style: 'width: 300px' }, true)

    const { view } = editor
    const window = view.dom.ownerDocument.defaultView!
    const table = view.dom.querySelector('table') as HTMLTableElement

    // The test DOM has no layout: a 1000 pixel container and a table at half of it.
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      paddingLeft: '0px',
      paddingRight: '0px',
    } as CSSStyleDeclaration)
    Object.defineProperty(table.parentElement, 'clientWidth', { value: 1000 })
    Object.defineProperty(table, 'offsetWidth', { value: 500 })

    view.dispatch(view.state.tr.setMeta(columnResizingPluginKey, { setHandle: 2 }))
    view.dom
      .querySelector('td')!
      .dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, clientX: 100 }))
    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    const cells = editor.state.doc.firstChild!.firstChild!

    expect(cells.child(0).attrs.colwidth).toEqual([175])
    expect(cells.child(1).attrs.colwidth).toEqual([325])
    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(50)
  })

  // The test DOM has no layout: a 1000 pixel container and a table at half of it.
  const startMeasuredDrag = (view: Editor['view']) => {
    const window = view.dom.ownerDocument.defaultView!
    const table = view.dom.querySelector('table') as HTMLTableElement

    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      paddingLeft: '0px',
      paddingRight: '0px',
    } as CSSStyleDeclaration)
    Object.defineProperty(table.parentElement, 'clientWidth', { value: 1000 })
    Object.defineProperty(table, 'offsetWidth', { value: 500 })

    view.dispatch(view.state.tr.setMeta(columnResizingPluginKey, { setHandle: 2 }))
    view.dom
      .querySelector('td')!
      .dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, clientX: 100 }))

    return { window, table }
  }

  // Ending the drag redraws the resize handle, so the table view applies the node's styles
  // again although the document did not change.
  it('restores the column styles when a drag ends where it started', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)

    const { window, table } = startMeasuredDrag(editor.view)
    const before = table.querySelector('colgroup')!.innerHTML

    window.dispatchEvent(new window.MouseEvent('mousemove', { buttons: 1, clientX: 150 }))
    expect(table.querySelector('colgroup')!.innerHTML).not.toBe(before)

    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 100 }))

    expect(table.querySelector('colgroup')!.innerHTML).toBe(before)
    expect(table.style.width).toBe('50%')
  })

  it('keeps widths that changed during a drag', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)

    const { view } = editor
    const { window } = startMeasuredDrag(view)

    view.dispatch(view.state.tr.setNodeAttribute(0, 'relativeWidth', 80))
    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    const cells = editor.state.doc.firstChild!.firstChild!

    expect(cells.child(0).attrs.colwidth).toEqual([100])
    expect(cells.child(1).attrs.colwidth).toEqual([300])
    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(80)
  })

  it('keeps a column width that changed during a drag', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)

    const { view } = editor
    const { window } = startMeasuredDrag(view)
    // The second cell of the only row: table, row, first cell with an empty paragraph.
    const secondCellPos = 1 + 1 + view.state.doc.firstChild!.firstChild!.firstChild!.nodeSize
    const secondCell = view.state.doc.nodeAt(secondCellPos)!

    view.dispatch(
      view.state.tr.setNodeMarkup(secondCellPos, null, { ...secondCell.attrs, colwidth: [400] }),
    )
    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    const cells = editor.state.doc.firstChild!.firstChild!

    expect(cells.child(0).attrs.colwidth).toEqual([100])
    expect(cells.child(1).attrs.colwidth).toEqual([400])
    expect(editor.state.doc.firstChild?.attrs.relativeWidth).toBe(50)
  })

  it('ends a drag at the release after a plugin was registered mid-drag', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)

    const { window } = startMeasuredDrag(editor.view)

    editor.registerPlugin(new Plugin({ key: new PluginKey('midDrag') }))
    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    expect(columnResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(editor.state.doc.firstChild!.firstChild!.child(0).attrs.colwidth).toEqual([175])
  })

  it('cancels the drag when the editor becomes read-only mid-drag', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)

    const { window, table } = startMeasuredDrag(editor.view)
    const before = table.querySelector('colgroup')!.innerHTML
    const removeListener = vi.spyOn(window, 'removeEventListener')

    window.dispatchEvent(new window.MouseEvent('mousemove', { buttons: 1, clientX: 150 }))
    editor.setEditable(false)

    expect(columnResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(table.querySelector('colgroup')!.innerHTML).toBe(before)
    expect(removeListener).toHaveBeenCalledWith('mouseup', expect.any(Function))
    expect(removeListener).toHaveBeenCalledWith('mousemove', expect.any(Function))

    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    const cells = editor.state.doc.firstChild!.firstChild!

    expect(cells.child(0).attrs.colwidth).toEqual([100])
    expect(cells.child(1).attrs.colwidth).toEqual([300])
  })

  it('cancels a drag whose start makes the editor read-only', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)
    editor.on('transaction', ({ transaction }) => {
      if (transaction.getMeta(columnResizingPluginKey)?.setDragging) {
        editor!.setEditable(false)
      }
    })

    const window = editor.view.dom.ownerDocument.defaultView!
    const removeListener = vi.spyOn(window, 'removeEventListener')
    const { table } = startMeasuredDrag(editor.view)
    const before = table.querySelector('colgroup')!.innerHTML

    window.dispatchEvent(new window.MouseEvent('mousemove', { buttons: 1, clientX: 150 }))

    expect(table.querySelector('colgroup')!.innerHTML).toBe(before)
    expect(columnResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(removeListener).toHaveBeenCalledWith('mousemove', expect.any(Function))
  })

  it('cancels a drag when a reconfigured state makes the editor read-only', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)

    const { view } = editor
    const { window, table } = startMeasuredDrag(view)
    const before = table.querySelector('colgroup')!.innerHTML
    const plugins = [...view.state.plugins, new Plugin({ key: new PluginKey('midDrag') })]

    view.setProps({ state: view.state.reconfigure({ plugins }), editable: () => false })
    window.dispatchEvent(new window.MouseEvent('mousemove', { buttons: 1, clientX: 150 }))

    expect(table.querySelector('colgroup')!.innerHTML).toBe(before)
    expect(columnResizingPluginKey.getState(view.state)?.dragging).toBeNull()
  })

  it('leaves no drag behind when its start is filtered', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)
    editor.registerPlugin(
      new Plugin({
        filterTransaction: transaction =>
          !transaction.getMeta(columnResizingPluginKey)?.setDragging,
      }),
    )

    const window = editor.view.dom.ownerDocument.defaultView!
    const removeListener = vi.spyOn(window, 'removeEventListener')
    const { table } = startMeasuredDrag(editor.view)
    const before = table.querySelector('colgroup')!.innerHTML

    window.dispatchEvent(new window.MouseEvent('mousemove', { buttons: 1, clientX: 150 }))
    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    expect(table.querySelector('colgroup')!.innerHTML).toBe(before)
    expect(removeListener).toHaveBeenCalledWith('mousemove', expect.any(Function))
    expect(editor.state.doc.firstChild!.firstChild!.child(0).attrs.colwidth).toEqual([100])
  })

  it('writes no widths when the editor is read-only at the release', () => {
    editor = createStyledEditor({ relativeWidth: 50 }, true)

    const { view } = editor
    const { window, table } = startMeasuredDrag(view)
    const before = table.querySelector('colgroup')!.innerHTML

    window.dispatchEvent(new window.MouseEvent('mousemove', { buttons: 1, clientX: 150 }))
    // Changes `editable` without an update, so only the release sees it.
    Object.defineProperty(view, 'editable', { value: false, configurable: true })
    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 150 }))

    const cells = editor.state.doc.firstChild!.firstChild!

    expect(cells.child(0).attrs.colwidth).toEqual([100])
    expect(cells.child(1).attrs.colwidth).toEqual([300])
    expect(columnResizingPluginKey.getState(editor.state)?.dragging).toBeNull()
    expect(table.querySelector('colgroup')!.innerHTML).toBe(before)
  })
})
