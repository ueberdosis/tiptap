import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { getSelectionRect } from './getSelectionRect.js'

const hidden = { top: 0, bottom: 0, left: 0, right: 0 }

describe('getSelectionRect', () => {
  let editor: Editor
  let coords: Record<number, { top: number; bottom: number; left: number; right: number }>

  beforeEach(() => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text],
      content: '<p>First</p><p>Last</p>',
    })

    // Both blocks have 100px of space around their text
    coords = {
      0: { top: 0, bottom: 0, left: 10, right: 510 },
      1: { top: 100, bottom: 120, left: 10, right: 10 },
      12: { top: 320, bottom: 340, left: 50, right: 50 },
      13: { top: 440, bottom: 440, left: 10, right: 510 },
    }

    editor.commands.selectAll()
    vi.spyOn(editor.view, 'coordsAtPos').mockImplementation(pos => coords[pos])
  })

  afterEach(() => {
    editor.destroy()
  })

  it('measures from the first to the last line and keeps the block width', () => {
    expect(getSelectionRect(editor.view, editor.state.selection)).toMatchObject({
      top: 100,
      bottom: 340,
      left: 10,
      right: 510,
    })
  })

  it('uses the block edge when the last text is hidden', () => {
    coords[12] = hidden

    expect(getSelectionRect(editor.view, editor.state.selection)).toMatchObject({
      top: 100,
      bottom: 440,
    })
  })

  it('uses the block edge when the first text is hidden', () => {
    coords[1] = hidden

    expect(getSelectionRect(editor.view, editor.state.selection)).toMatchObject({
      top: 0,
      bottom: 340,
    })
  })

  it('measures only the selected text for a text selection', () => {
    coords[9] = { top: 320, bottom: 340, left: 20, right: 20 }
    coords[11] = { top: 320, bottom: 340, left: 40, right: 40 }
    editor.commands.setTextSelection({ from: 9, to: 11 })

    expect(getSelectionRect(editor.view, editor.state.selection)).toMatchObject({
      top: 320,
      bottom: 340,
      left: 20,
      right: 40,
    })
  })
})
