import { Editor, Extension } from '@tiptap/core'
import Collaboration from '@tiptap/extension-collaboration'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { Plugin, PluginKey } from '@tiptap/core/pm/state'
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

  it('is not available when the sync plugin key has a number, such as y-sync$1', () => {
    // A second package that creates the key gets a numbered one from ProseMirror.
    const key = new PluginKey('y-sync')
    const SuffixedSync = Extension.create({
      name: 'suffixedSync',
      addProseMirrorPlugins: () => [new Plugin({ key })],
    })
    const editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Table,
        TableRow,
        TableCell,
        TableHeader,
        SuffixedSync,
      ],
      content: '<table><tbody><tr><td><p>b</p></td></tr><tr><td><p>a</p></td></tr></tbody></table>',
    })

    editors.push(editor)

    expect((key as unknown as { key: string }).key).toMatch(/^y-sync\$\d+$/)
    expect(editor.can().sortByColumn({ index: 0, pos: TABLE_POS })).toBe(false)
    expect(editor.commands.sortByColumn({ index: 0, pos: TABLE_POS })).toBe(false)
    expect(rowsOf(editor)).toEqual(['b', 'a'])
  })
})

describe('moveRow and moveColumn with collaboration', () => {
  const editors: Editor[] = []

  afterEach(() => {
    editors.splice(0).forEach(editor => editor.destroy())
  })

  it.each([
    ['moveRow', (editor: Editor) => editor.commands.moveRow({ from: 0, to: 1, pos: TABLE_POS })],
    [
      'moveColumn',
      (editor: Editor) => editor.commands.moveColumn({ from: 0, to: 1, pos: TABLE_POS }),
    ],
  ])('%s is not available, so an edit another peer makes at the same time is kept', (_, move) => {
    const first = new Y.Doc()
    const second = new Y.Doc()
    const mover = createPeer(first)

    editors.push(mover)
    mover.commands.setContent(
      '<table><tbody>' +
        '<tr><td><p>a</p></td><td><p>b</p></td></tr>' +
        '<tr><td><p>c</p></td><td><p>d</p></td></tr>' +
        '</tbody></table>',
    )
    sync(first, second)

    const writer = createPeer(second)

    editors.push(writer)

    expect(move(mover)).toBe(false)
    writer.commands.insertContentAt(textEnd(writer, 'a'), '!')
    sync(first, second)

    expect(rowsOf(mover)).toEqual(['a!b', 'cd'])
    expect(rowsOf(writer)).toEqual(['a!b', 'cd'])
  })
})
