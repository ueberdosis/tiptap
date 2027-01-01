import { Editor, type Range } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Link, { type LinkOptions } from '@tiptap/extension-link'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

describe('pasting a URL', () => {
  let editor: Editor | null = null

  const onlyAllowedSite: Partial<LinkOptions> = {
    defaultProtocol: 'https',
    isAllowedUri: url => url.startsWith('https://allowed.com'),
  }
  const noEmailLinks: Partial<LinkOptions> = {
    isAllowedUri: url => !url.startsWith('mailto:'),
  }

  const paste = (
    url: string,
    options: Partial<LinkOptions> = {},
    selection: number | Range = { from: 1, to: 6 },
  ) => {
    editor = new Editor({
      element: document.body.appendChild(document.createElement('div')),
      extensions: [
        Document,
        Text,
        Paragraph,
        Link.configure({
          HTMLAttributes: { target: null, rel: null },
          ...options,
        }),
      ],
      content: '<p>click here</p>',
    })

    editor.commands.setTextSelection(selection)
    editor.view.pasteText(url)

    return editor.getHTML()
  }

  afterEach(() => {
    editor?.view.dom.parentElement?.remove()
    editor?.destroy()
    editor = null
  })

  it('links the selected text when isAllowedUri accepts the URL', () => {
    expect(paste('https://allowed.com', onlyAllowedSite)).toBe(
      '<p><a href="https://allowed.com">click</a> here</p>',
    )
  })

  it('replaces the selected text without a link when isAllowedUri rejects the URL', () => {
    expect(paste('https://blocked.com', onlyAllowedSite)).toBe('<p>https://blocked.com here</p>')
  })

  it('does not link a file URL with the default options', () => {
    expect(paste('file:///notes.pdf')).toBe('<p>file:///notes.pdf here</p>')
  })

  it('does not link a localhost address with a port', () => {
    expect(paste('localhost:3000')).toBe('<p>localhost:3000 here</p>')
  })

  it('does not link an email address when isAllowedUri rejects mailto links', () => {
    expect(paste('me@example.com', noEmailLinks)).toBe('<p>me@example.com here</p>')
  })

  it('does not link an email address pasted with a trailing space when isAllowedUri rejects mailto links', () => {
    expect(paste('me@example.com ', noEmailLinks, { from: 1, to: 11 })).toBe(
      '<p>me@example.com </p>',
    )
  })

  it('links the selected text when isAllowedUri accepts the URL with its default protocol', () => {
    expect(paste('allowed.com', onlyAllowedSite)).toBe(
      '<p><a href="https://allowed.com">click</a> here</p>',
    )
  })

  it('links the pasted text when isAllowedUri accepts the URL with its default protocol', () => {
    expect(paste('allowed.com', onlyAllowedSite, 11)).toBe(
      '<p>click here<a href="https://allowed.com">allowed.com</a></p>',
    )
  })
})
