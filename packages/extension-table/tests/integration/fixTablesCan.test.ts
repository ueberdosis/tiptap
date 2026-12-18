import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import type * as Tables from '@tiptap/core/pm/tables'
import { fixTables } from '@tiptap/core/pm/tables'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

vi.mock('@tiptap/core/pm/tables', async importOriginal => {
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
      extensions: [Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader],
      content: broken,
    })
    vi.mocked(fixTables).mockClear()

    expect(editor.can().fixTables()).toBe(true)
    expect(fixTables).not.toHaveBeenCalled()
  })
})
