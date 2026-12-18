import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import type * as Tables from '@tiptap/pm/tables'
import { fixTables } from '@tiptap/pm/tables'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

vi.mock('@tiptap/pm/tables', async importOriginal => {
  const original = await importOriginal<typeof Tables>()

  return { ...original, fixTables: vi.fn(original.fixTables) }
})

const broken =
  '<table><tbody>' +
  '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
  '<tr><td><p>c</p></td></tr>' +
  '</tbody></table>'

describe('fixTables', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('does not scan the document in can()', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Table,
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: broken,
    })
    vi.mocked(fixTables).mockClear()

    expect(editor.can().fixTables()).toBe(true)
    expect(fixTables).not.toHaveBeenCalled()
  })
})
