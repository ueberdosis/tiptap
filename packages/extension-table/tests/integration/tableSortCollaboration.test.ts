import { Editor } from '@tiptap/core'
import Collaboration from '@tiptap/extension-collaboration'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import * as Y from 'yjs'

const sync = (first: Y.Doc, second: Y.Doc) => {
  Y.applyUpdate(second, Y.encodeStateAsUpdate(first))
  Y.applyUpdate(first, Y.encodeStateAsUpdate(second))
}

const createPeer = (document: Y.Doc) =>
  new Editor({
    element: globalThis.document.createElement('div'),
    extensions: [
      Document,
      Paragraph,
      Text,
      Table,
      TableRow,
      TableCell,
      TableHeader,
      Collaboration.configure({ document }),
    ],
  })

const rowsOf = (editor: Editor) => {
  const rows: string[] = []

  editor.state.doc.descendants(node => {
    if (node.type.name === 'tableRow') {
      rows.push(node.textContent)
    }
  })

  return rows
}

const textEnd = (editor: Editor, text: string) => {
  let end = -1

  editor.state.doc.descendants((node, pos) => {
    if (node.isText && node.text === text) {
      end = pos + text.length
    }
  })

  return end
}

// Position 1 is inside the table that starts the document.
const TABLE_POS = 1

describe('sortByColumn with collaboration', () => {
  const editors: Editor[] = []

  afterEach(() => {
    editors.splice(0).forEach(editor => editor.destroy())
  })

  it('is not available, so an edit another peer makes at the same time is kept', () => {
    const first = new Y.Doc()
    const second = new Y.Doc()
    const sorter = createPeer(first)

    editors.push(sorter)
    sorter.commands.setContent(
      `<table><tbody>${['d', 'e', 'c', 'a', 'b']
        .map(text => `<tr><td><p>${text}</p></td></tr>`)
        .join('')}</tbody></table>`,
    )
    sync(first, second)

    const writer = createPeer(second)

    editors.push(writer)

    // The binding would rebuild row "c" although it keeps index 2, and lose "c!".
    expect(sorter.can().sortByColumn({ index: 0, pos: TABLE_POS })).toBe(false)
    expect(sorter.commands.sortByColumn({ index: 0, pos: TABLE_POS })).toBe(false)
    writer.commands.insertContentAt(textEnd(writer, 'c'), '!')
    sync(first, second)

    expect(rowsOf(sorter)).toEqual(['d', 'e', 'c!', 'a', 'b'])
    expect(rowsOf(writer)).toEqual(['d', 'e', 'c!', 'a', 'b'])
  })
})
