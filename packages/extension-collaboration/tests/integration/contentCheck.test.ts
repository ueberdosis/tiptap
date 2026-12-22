import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vite-plus/test'
import * as Y from 'yjs'

import Collaboration from '@tiptap/extension-collaboration'

const createSharedDocument = () => {
  const ydoc = new Y.Doc()
  const fragment = ydoc.getXmlFragment('default')
  const paragraph = new Y.XmlElement('paragraph')

  paragraph.insert(0, [new Y.XmlText('Kept')])
  fragment.insert(0, [paragraph, new Y.XmlElement('unknownNode')])

  return { ydoc, fragment }
}

describe('content check with collaboration', () => {
  let editor: Editor | null = null

  afterEach(() => {
    editor?.destroy()
    editor = null
  })

  it('keeps shared content the schema cannot show and emits contentError', () => {
    const { ydoc, fragment } = createSharedDocument()
    const sharedContent = fragment.toString()
    const updates: Uint8Array[] = []
    const onContentError = vi.fn()

    ydoc.on('update', (update: Uint8Array) => updates.push(update))
    editor = new Editor({
      element: document.createElement('div'),
      extensions: [Document, Paragraph, Text, Collaboration.configure({ document: ydoc })],
      enableContentCheck: true,
      onContentError,
    })

    expect(onContentError).toHaveBeenCalledOnce()
    expect(onContentError.mock.calls[0][0].error).toBeInstanceOf(Error)
    expect(editor.isEditable).toBe(false)
    expect(editor.getText()).toBe('Kept')
    expect(fragment.toString()).toBe(sharedContent)
    expect(updates).toHaveLength(0)
  })

  it('stays editable after undoing the first edit', () => {
    const ydoc = new Y.Doc()
    const onContentError = vi.fn()

    editor = new Editor({
      element: document.createElement('div'),
      extensions: [Document, Paragraph, Text, Collaboration.configure({ document: ydoc })],
      enableContentCheck: true,
      onContentError,
    })
    editor.commands.insertContent('Hello')
    editor.commands.undo()

    expect(editor.getText()).toBe('')
    expect(ydoc.getXmlFragment('default').length).toBe(0)
    expect(editor.isEditable).toBe(true)
    expect(onContentError).not.toHaveBeenCalled()
  })

  it('keeps both editors editable when a collaborator deletes everything', () => {
    const writerDocument = new Y.Doc()
    const readerDocument = new Y.Doc()
    const onContentError = vi.fn()
    const createEditor = (ydoc: Y.Doc) =>
      new Editor({
        element: document.createElement('div'),
        extensions: [Document, Paragraph, Text, Collaboration.configure({ document: ydoc })],
        enableContentCheck: true,
        onContentError,
      })

    writerDocument.on('update', (update: Uint8Array) => Y.applyUpdate(readerDocument, update))
    editor = createEditor(writerDocument)
    const reader = createEditor(readerDocument)
    onTestFinished(() => reader.destroy())

    editor.commands.insertContent('Hello')
    expect(reader.getText()).toBe('Hello')
    const sharedContent = writerDocument.getXmlFragment('default')
    writerDocument.transact(() => sharedContent.delete(0, sharedContent.length))

    expect(readerDocument.getXmlFragment('default').length).toBe(0)
    expect(reader.getText()).toBe('')
    expect(reader.isEditable).toBe(true)
    expect(editor.isEditable).toBe(true)
    expect(onContentError).not.toHaveBeenCalled()
  })

  it('stops syncing when the app disables collaboration', () => {
    const { ydoc } = createSharedDocument()
    const destroy = vi.spyOn(ydoc, 'destroy')

    editor = new Editor({
      element: document.createElement('div'),
      extensions: [Document, Paragraph, Text, Collaboration.configure({ document: ydoc })],
      enableContentCheck: true,
      onContentError: ({ editor: contentErrorEditor, disableCollaboration }) => {
        disableCollaboration()
        contentErrorEditor.setEditable(false, false)
      },
    })

    expect(editor.storage.collaboration.isDisabled).toBe(true)
    expect(editor.isEditable).toBe(false)
    expect(destroy).toHaveBeenCalled()
  })

  it('repairs shared content when the content check is off', () => {
    const { ydoc, fragment } = createSharedDocument()
    const onContentError = vi.fn()

    editor = new Editor({
      element: document.createElement('div'),
      extensions: [Document, Paragraph, Text, Collaboration.configure({ document: ydoc })],
      onContentError,
    })

    expect(onContentError).not.toHaveBeenCalled()
    expect(editor.isEditable).toBe(true)
    expect(fragment.toString()).toBe('<paragraph>Kept</paragraph>')
  })
})
