import { Editor, Node } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { getSelectionRect } from './getSelectionRect.js'

const Columns = Node.create({
  name: 'columns',
  group: 'block',
  content: 'block+',
  parseHTML: () => [{ tag: 'section' }],
  renderHTML: () => ['section', 0],
})

const Banner = Node.create({
  name: 'banner',
  group: 'block',
  atom: true,
  selectable: false,
  parseHTML: () => [{ tag: 'aside' }],
  renderHTML: () => ['aside'],
})

const Icon = Node.create({
  name: 'icon',
  group: 'inline',
  inline: true,
  atom: true,
  parseHTML: () => [{ tag: 'i' }],
  renderHTML: () => ['i'],
})

const line = (top: number, left = 10) => ({ top, bottom: top + 20, left, right: left })
const edge = (y: number) => ({ top: y, bottom: y, left: 10, right: 510 })
const hidden = { top: 0, bottom: 0, left: 0, right: 0 }

describe('getSelectionRect', () => {
  let editor: Editor

  // Fakes the layout, because happy-dom has none
  const createEditor = (content: string, coords: Record<number, ReturnType<typeof edge>>) => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, Columns, Banner, Icon],
      content,
    })
    editor.commands.selectAll()
    vi.spyOn(editor.view, 'coordsAtPos').mockImplementation(pos => coords[pos])
  }

  // Two paragraphs with 100px of space around their text
  const paragraphs = '<p>First</p><p>Last</p>'
  const paragraphCoords = {
    0: edge(20),
    1: line(100),
    6: line(100, 50),
    8: line(320),
    12: line(320, 50),
    13: edge(440),
  }

  const measure = () => getSelectionRect(editor.view, editor.state.selection)

  afterEach(() => {
    editor.destroy()
  })

  it('measures from the first to the last line and keeps the block width', () => {
    createEditor(paragraphs, paragraphCoords)

    expect(measure()).toMatchObject({ top: 100, bottom: 340, left: 10, right: 510 })
  })

  it.each([
    { block: 'first', coords: { 1: hidden, 6: hidden }, expected: { top: 20, bottom: 340 } },
    { block: 'last', coords: { 8: hidden, 12: hidden }, expected: { top: 100, bottom: 440 } },
  ])('uses the block edge when the $block block is hidden', ({ coords, expected }) => {
    createEditor(paragraphs, { ...paragraphCoords, ...coords })

    expect(measure()).toMatchObject(expected)
  })

  it('includes the highest and the lowest column', () => {
    createEditor('<section><p>A</p><p>B</p><p>C</p></section>', {
      0: edge(0),
      2: line(150),
      3: line(150),
      5: line(100),
      6: line(300),
      8: line(150),
      9: line(150),
      11: edge(440),
    })

    expect(measure()).toMatchObject({ top: 100, bottom: 320 })
  })

  it('includes an atom that cannot be selected', () => {
    createEditor('<section><aside></aside><p>A</p></section>', {
      0: edge(0),
      1: edge(50),
      2: edge(250),
      3: line(300),
      4: line(300),
      6: edge(440),
    })

    expect(measure()).toMatchObject({ top: 50, bottom: 320 })
  })

  it('includes an inline atom that is taller than the text', () => {
    createEditor('<p>A<i></i>B</p>', {
      0: edge(0),
      1: line(100),
      2: { top: 40, bottom: 120, left: 20, right: 20 },
      3: { top: 40, bottom: 120, left: 60, right: 60 },
      4: line(100),
      5: edge(440),
    })

    expect(measure()).toMatchObject({ top: 40, bottom: 120 })
  })

  it('stays inside a block that is scrolled', () => {
    createEditor('<p>A</p>', { 0: edge(100), 1: line(-300), 2: line(500), 3: edge(200) })

    expect(measure()).toMatchObject({ top: 100, bottom: 200 })
  })

  it('measures the last block when it is the same node as the first', () => {
    createEditor('<p>A</p>', {
      0: edge(0),
      1: line(100),
      2: line(100),
      4: line(320),
      5: line(320),
      6: edge(440),
    })
    const { state, view } = editor
    const paragraph = state.doc.child(0)

    view.dispatch(state.tr.insert(state.doc.content.size, paragraph))
    editor.commands.selectAll()

    expect(editor.state.doc.lastChild).toBe(editor.state.doc.firstChild)
    expect(measure()).toMatchObject({ top: 100, bottom: 340 })
  })

  it('measures only the selected text for a text selection', () => {
    createEditor(paragraphs, { 9: line(320, 20), 11: line(320, 40) })
    editor.commands.setTextSelection({ from: 9, to: 11 })

    expect(measure()).toMatchObject({ top: 320, bottom: 340, left: 20, right: 40 })
  })
})
