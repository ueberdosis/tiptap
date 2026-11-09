import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow, TableView } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<table><tbody><tr><td colwidth="50"><p>a</p></td><td><p>b</p></td></tr></tbody></table>'

const createEditor = (options: Parameters<typeof Table.configure>[0]) =>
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
    content,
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
    expect(received[4]).toEqual({ defaultCellMinWidth: 120 })
  })
})
