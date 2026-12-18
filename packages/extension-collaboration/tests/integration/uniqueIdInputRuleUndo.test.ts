import { Editor, Extension } from '@tiptap/core'
import Collaboration from '@tiptap/extension-collaboration'
import { UniqueID } from '@tiptap/extension-unique-id'
import { Plugin, TextSelection } from '@tiptap/core/pm/state'
import StarterKit from '@tiptap/starter-kit'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import * as Y from 'yjs'

const MoveCursorAfterConversion = Extension.create({
  name: 'moveCursorAfterConversion',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        appendTransaction(transactions, _, state) {
          if (transactions.some(transaction => transaction.getMeta('inputRule'))) {
            return state.tr.setSelection(TextSelection.atEnd(state.doc))
          }

          return null
        },
      }),
    ]
  },
})

describe.each([false, true])('input rule undo with UniqueID, collaboration: %s', collaboration => {
  let editor: Editor
  let document: Y.Doc

  afterEach(() => {
    editor.destroy()
    document.destroy()
  })

  const convert = async ({
    marker,
    type,
    text,
    moveCursor = false,
  }: {
    marker: string
    type: string
    text?: string
    moveCursor?: boolean
  }) => {
    document = new Y.Doc()
    editor = new Editor({
      extensions: [
        StarterKit.configure({ trailingNode: false, undoRedo: collaboration ? false : {} }),
        UniqueID.configure({ types: [type] }),
        ...(collaboration ? [Collaboration.configure({ document })] : []),
        ...(moveCursor ? [MoveCursorAfterConversion] : []),
      ],
    })
    await new Promise<void>(resolve => setTimeout(resolve, 10))
    if (text) {
      editor.commands.setContent({
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
      })
      editor.commands.setTextSelection(1)
    }

    editor.commands.insertContent(marker)

    const { from, to } = editor.state.selection
    expect(
      editor.view.someProp('handleTextInput', handler => handler(editor.view, from, to, ' ')),
    ).toBe(true)
    expect(editor.state.doc.firstChild?.type.name).toBe(type)
    expect(editor.state.doc.firstChild?.attrs.id).toEqual(expect.any(String))
  }

  it.each([
    { marker: '##', type: 'heading' },
    { marker: '>', type: 'blockquote' },
  ])('reverses $type conversion after assigning an ID', async ({ marker, type }) => {
    await convert({ marker, type })
    expect(
      editor.view.someProp('handleKeyDown', handler =>
        handler(editor.view, new KeyboardEvent('keydown', { key: 'Backspace' })),
      ),
    ).toBe(true)
    expect(editor.state.doc.firstChild?.type.name).toBe('paragraph')
    expect(editor.getText()).toBe(`${marker} `)
    expect(editor.state.selection.from).toBe(marker.length + 2)
  })

  it.each([
    { marker: '##', type: 'heading', text: '' },
    { marker: '##', type: 'heading', text: 'Article' },
    { marker: '>', type: 'blockquote', text: '' },
    { marker: '>', type: 'blockquote', text: 'Article' },
  ])('restores the cursor when undoing $type conversion with text "$text"', async scenario => {
    const { marker, text } = scenario
    await convert(scenario)
    const convertedDocument = editor.state.doc
    const convertedSelection = editor.state.selection

    for (let cycle = 0; cycle < 2; cycle++) {
      expect(editor.commands.undo()).toBe(true)
      expect(editor.state.doc.firstChild?.type.name).toBe('paragraph')
      expect(editor.getText()).toBe(`${marker} ${text}`)
      expect(editor.state.selection.empty).toBe(true)
      expect(editor.state.selection.from).toBe(marker.length + 2)

      expect(editor.commands.redo()).toBe(true)
      expect(editor.state.doc.eq(convertedDocument)).toBe(true)
      expect(editor.state.selection.eq(convertedSelection)).toBe(true)
    }
  })

  it('restores the cursor when an appended transaction moves it after conversion', async () => {
    await convert({ marker: '##', type: 'heading', text: 'Article', moveCursor: true })
    const convertedSelection = TextSelection.atEnd(editor.state.doc)
    expect(editor.state.selection.eq(convertedSelection)).toBe(true)

    expect(editor.commands.undo()).toBe(true)
    expect(editor.state.selection.from).toBe(4)

    expect(editor.commands.redo()).toBe(true)
    expect(editor.state.selection.eq(convertedSelection)).toBe(true)
  })

  it('clears input rule undo after further typing', async () => {
    await convert({ marker: '##', type: 'heading' })

    editor.commands.insertContent('text')

    expect(editor.commands.undoInputRule()).toBe(false)
    expect(editor.getText()).toBe('text')
  })

  it('clears input rule undo after moving the selection', async () => {
    await convert({ marker: '##', type: 'heading' })

    editor.commands.setTextSelection(1)

    expect(editor.commands.undoInputRule()).toBe(false)
  })
})
