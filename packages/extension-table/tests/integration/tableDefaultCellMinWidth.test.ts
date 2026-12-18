import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import {
  createColGroup,
  Table,
  TableCell,
  TableHeader,
  TableRow,
  TableView,
  updateColumns,
} from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { columnResizingPluginKey } from '@tiptap/core/pm/tables'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<table><tbody><tr><td colwidth="50"><p>a</p></td><td><p>b</p></td></tr></tbody></table>'

const createEditor = (options: Parameters<typeof Table.configure>[0], html = content) =>
  new Editor({
    element: document.createElement('div'),
    extensions: [
      Document,
      Paragraph,
      Text,
      Table.configure(options),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content: html,
  })

describe('defaultCellMinWidth', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('uses cellMinWidth for columns without a width by default', () => {
    editor = createEditor({ cellMinWidth: 25 })

    expect(editor.getHTML()).toContain('<col style="width: 50px;"><col style="min-width: 25px;">')
  })

  it.each([false, true])(
    'gives columns without a width the default minimum with resizable: %s',
    resizable => {
      editor = createEditor({ cellMinWidth: 25, defaultCellMinWidth: 120, resizable })

      const cols = Array.from(editor.view.dom.querySelectorAll('col')).map(col => col.style.cssText)

      expect(cols).toEqual(['width: 50px;', 'min-width: 120px;'])
      expect(editor.getHTML()).toContain(
        '<col style="width: 50px;"><col style="min-width: 120px;">',
      )
    },
  )

  it('passes the default minimum to a custom View in its options', () => {
    let received: unknown[] = []

    class RecordingView extends TableView {
      constructor(...args: ConstructorParameters<typeof TableView>) {
        super(...args)
        received = args
      }
    }

    editor = createEditor({ cellMinWidth: 25, defaultCellMinWidth: 120, View: RecordingView })

    expect(received[1]).toBe(25)
    expect(received[4]).toMatchObject({ defaultCellMinWidth: 120 })
  })

  it('gives columnResizing the default minimum while a column is dragged', () => {
    editor = createEditor({ cellMinWidth: 25, defaultCellMinWidth: 120, resizable: true })

    const { view } = editor
    const window = view.dom.ownerDocument.defaultView!
    const table = view.dom.querySelector('table') as HTMLTableElement

    view.dispatch(view.state.tr.setMeta(columnResizingPluginKey, { setHandle: 2 }))
    view.dom
      .querySelector('td')!
      .dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, clientX: 100 }))

    expect(columnResizingPluginKey.getState(view.state)?.dragging).toBeTruthy()
    // prosemirror-tables redraws the columns: 50px stored plus the default for the other one.
    expect(table.style.minWidth).toBe('170px')

    window.dispatchEvent(new window.MouseEvent('mouseup', { clientX: 100 }))
  })

  it('does not use the default minimum in a table with a relative width', () => {
    editor = createEditor(
      { cellMinWidth: 25, defaultCellMinWidth: 120 },
      '<table style="width: 100%"><tbody><tr><td colwidth="50"><p>a</p></td><td><p>b</p></td></tr></tbody></table>',
    )

    expect(editor.getHTML()).toContain('<table style="width: 100%; min-width: 50px;">')
    expect(editor.getHTML()).toContain('<col style="width: 50%;"><col style="width: 50%;">')
  })

  it('accepts one minimum or both in createColGroup and updateColumns', () => {
    editor = createEditor({})

    const node = editor.state.doc.firstChild!
    const both = { cellMinWidth: 25, defaultCellMinWidth: 120 }

    expect(createColGroup(node, 25).tableMinWidth).toBe('75px')
    expect(createColGroup(node, both).tableMinWidth).toBe('170px')

    const table = document.createElement('table')
    const colgroup = table.appendChild(document.createElement('colgroup'))

    updateColumns(node, colgroup, table, 25)
    expect(table.style.minWidth).toBe('75px')

    updateColumns(node, colgroup, table, both)
    expect(table.style.minWidth).toBe('170px')
    expect(colgroup.lastElementChild?.getAttribute('style')).toBe('min-width: 120px;')
  })
})
