import { Editor, UndoRedoExtension } from '@tiptap/core'
import Collaboration from '@tiptap/extension-collaboration'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import * as Y from 'yjs'

describe('Collaboration and core UndoRedoExtension', () => {
  let editor: Editor | null = null
  let document: Y.Doc | null = null

  afterEach(() => {
    editor?.destroy()
    editor = null
    document?.destroy()
    document = null
    vi.restoreAllMocks()
  })

  it('automatically disables built-in undoRedo without warning', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    document = new Y.Doc()

    editor = new Editor({
      extensions: [Document, Paragraph, Text, Collaboration.configure({ document })],
    })

    await new Promise<void>(resolve => setTimeout(resolve, 10))

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(false)
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('keeps an explicitly passed UndoRedoExtension and logs a compatibility warning', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    document = new Y.Doc()

    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Collaboration.configure({ document }),
        UndoRedoExtension,
      ],
    })

    await new Promise<void>(resolve => setTimeout(resolve, 10))

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(true)
    expect(warnSpy).toHaveBeenCalledWith(
      '[tiptap warn]: "@tiptap/extension-collaboration" comes with its own history support and is not compatible with "UndoRedoExtension" ("undoRedo").',
    )
  })
})
