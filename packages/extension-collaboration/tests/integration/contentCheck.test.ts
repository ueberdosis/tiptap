import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Link from '@tiptap/extension-link'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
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

  it.each([true, false])(
    'checks initial node attributes with enableContentCheck=%s',
    enableContentCheck => {
      const ydoc = new Y.Doc()
      const heading = new Y.XmlElement('heading')
      heading.setAttribute('alignment', 'center')
      heading.insert(0, [new Y.XmlText('Title')])
      ydoc.getXmlFragment('default').insert(0, [heading])
      const onContentError = vi.fn()

      editor = new Editor({
        extensions: [
          Document,
          Paragraph,
          Heading,
          Text,
          Collaboration.configure({ document: ydoc }),
        ],
        enableContentCheck,
        onContentError,
      })

      expect(onContentError).toHaveBeenCalledTimes(enableContentCheck ? 1 : 0)
      expect(editor.isEditable).toBe(!enableContentCheck)
      expect(heading.getAttribute('alignment')).toBe('center')

      heading.removeAttribute('alignment')
      expect(editor.isEditable).toBe(true)
      expect(editor.getText()).toBe('Title')
    },
  )

  it('pauses editing when a remote link gains an unknown attribute', () => {
    const ydoc = new Y.Doc()
    const paragraph = new Y.XmlElement('paragraph')
    const text = new Y.XmlText()
    paragraph.insert(0, [text])
    ydoc.getXmlFragment('default').insert(0, [paragraph])
    const link = { href: 'https://tiptap.dev' }
    text.insert(0, 'Link', { link })
    const onContentError = vi.fn()

    editor = new Editor({
      extensions: [Document, Paragraph, Link, Text, Collaboration.configure({ document: ydoc })],
      enableContentCheck: true,
      onContentError,
    })
    expect(onContentError).not.toHaveBeenCalled()

    const attributes = { link: { ...link, trackingId: '123' } }
    text.format(0, 4, attributes)

    expect(onContentError).toHaveBeenCalledOnce()
    expect(onContentError.mock.calls[0][0].error.message).toContain('trackingId')
    expect(editor.isEditable).toBe(false)
    expect(text.toDelta()).toEqual([{ insert: 'Link', attributes }])

    text.format(0, 4, { link })
    expect(editor.isEditable).toBe(true)
    expect(editor.getText()).toBe('Link')
  })

  it.each([
    [
      'keeps editing when a newer client adds an unset optional link attribute',
      null,
      null,
      undefined,
      true,
    ],
    [
      'pauses editing when a newer client sets an optional link attribute',
      null,
      '123',
      '123',
      false,
    ],
    ['pauses editing when a newer client sets a link attribute to null', 'none', null, null, false],
  ])('%s', (_name, defaultValue, value, stored, editable) => {
    const ydoc = new Y.Doc()
    const TrackedLink = Link.extend({
      addAttributes() {
        return { ...this.parent?.(), trackingId: { default: defaultValue } }
      },
    })
    const writer = new Editor({
      extensions: [
        Document,
        Paragraph,
        TrackedLink,
        Text,
        Collaboration.configure({ document: ydoc }),
      ],
    })
    try {
      const onContentError = vi.fn()
      editor = new Editor({
        extensions: [Document, Paragraph, Link, Text, Collaboration.configure({ document: ydoc })],
        enableContentCheck: true,
        onContentError,
      })

      writer.commands.setContent('<p><a href="https://tiptap.dev">Link</a></p>')
      writer.commands.setTextSelection({ from: 1, to: 5 })
      writer.commands.updateAttributes('link', { trackingId: value })

      const paragraph = ydoc.getXmlFragment('default').get(0) as Y.XmlElement
      const [{ attributes }] = (paragraph.get(0) as Y.XmlText).toDelta()
      expect(attributes.link.trackingId).toBe(stored)
      expect(onContentError).toHaveBeenCalledTimes(editable ? 0 : 1)
      expect(editor.isEditable).toBe(editable)
    } finally {
      writer.destroy()
    }
  })

  it('keeps editing when a newer client adds an unset node attribute with an undefined default', () => {
    const ydoc = new Y.Doc()
    const TaggedParagraph = Paragraph.extend({
      addAttributes() {
        return { tag: { default: undefined } }
      },
    })
    const writer = new Editor({
      extensions: [Document, TaggedParagraph, Text, Collaboration.configure({ document: ydoc })],
    })
    try {
      const onContentError = vi.fn()
      editor = new Editor({
        extensions: [Document, Paragraph, Text, Collaboration.configure({ document: ydoc })],
        enableContentCheck: true,
        onContentError,
      })
      writer.commands.setContent('<p>Hello</p>')

      const paragraph = ydoc.getXmlFragment('default').get(0) as Y.XmlElement
      expect(paragraph.getAttributes()).toHaveProperty('tag')
      expect(onContentError).not.toHaveBeenCalled()
      expect(editor.isEditable).toBe(true)
      expect(editor.getText()).toBe('Hello')
    } finally {
      writer.destroy()
    }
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
