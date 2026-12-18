import { Editor, generateHTML, getSchema, type JSONContent } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { generateHTML as generateBrowserHTML } from '@tiptap/html'
import { renderToHTMLString } from '@tiptap/static-renderer/pm/html-string'
import { describe, expect, test } from 'vite-plus/test'

import { generateHTML as generateServerHTML } from '../../../html/src/server/index.js'

const extensions = [Document, Paragraph, Text, TableKit]
const invalidWidth = '100px; position: fixed; width: 10'

function tableContent(type: string, colwidth: unknown): JSONContent {
  const cell = { type, attrs: { colwidth }, content: [{ type: 'paragraph' }] }
  const row = { type: 'tableRow', content: [cell] }

  return { type: 'doc', content: [{ type: 'table', content: [row] }] }
}

describe.each(['tableCell', 'tableHeader'])('%s column widths', type => {
  test('rejects CSS declarations when rendering JSON', () => {
    const content = tableContent(type, [invalidWidth])

    expect(() => generateHTML(content, extensions)).toThrow(/colwidth/)
    expect(() => generateBrowserHTML(content, extensions)).toThrow(/colwidth/)
    expect(() => generateServerHTML(content, extensions)).toThrow(/colwidth/)
    expect(() => renderToHTMLString({ content, extensions })).toThrow(/colwidth/)
  })

  test('requires null or an array of finite non-negative numbers', () => {
    const schema = getSchema(extensions)

    for (const value of ['100', 100, ['100'], [true], [-1], [NaN], [Infinity], [100, null]]) {
      expect(() => schema.nodeFromJSON(tableContent(type, value))).toThrow(/colwidth/)
    }

    for (const value of [null, [0], [100.5]]) {
      expect(() => schema.nodeFromJSON(tableContent(type, value))).not.toThrow()
    }
  })

  test('ignores widths changed after schema validation', () => {
    const widths: unknown[] = [100]
    const editor = new Editor({ extensions, content: tableContent(type, widths) })

    try {
      widths[0] = invalidWidth

      const table = document.createElement('div')
      table.innerHTML = editor.getHTML()
      expect(table.querySelector('table')?.style.position).toBe('')
      expect(table.querySelector('table')?.style.minWidth).toBe('25px')
    } finally {
      editor.destroy()
    }
  })
})

test('inserting a column through a merged cell preserves its other widths', () => {
  const editor = new Editor({
    extensions,
    content: `<table>
      <tr><td colspan="2" colwidth="100,120">ab</td></tr>
      <tr><td colwidth="100">a</td><td colwidth="120">b</td></tr>
    </table>`,
  })

  try {
    editor.commands.setTextSelection(12)
    expect(editor.commands.addColumnAfter()).toBe(true)
    const cell = editor.state.doc.firstChild?.firstChild?.firstChild
    expect(cell?.attrs.colwidth).toEqual([100, 0, 120])
    expect(editor.getHTML()).toContain('min-width: 245px')
  } finally {
    editor.destroy()
  }
})
