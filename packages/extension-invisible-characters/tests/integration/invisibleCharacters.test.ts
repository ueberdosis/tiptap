import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import HardBreak from '@tiptap/extension-hard-break'
import Heading from '@tiptap/extension-heading'
import InvisibleCharacters from '@tiptap/extension-invisible-characters'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

it('initializes without a document and injects styles only when mounted', () => {
  let editor: Editor
  vi.stubGlobal('document', undefined)
  try {
    editor = new Editor({
      element: null,
      extensions: [Document, Paragraph, Text, InvisibleCharacters],
      content: {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello world' }] }],
      },
    })
    editor.view.dispatch(editor.state.tr.insertText(' '))
    expect(editor.getText()).toBe(' hello world')
  } finally {
    vi.unstubAllGlobals()
  }

  try {
    editor.mount(document.createElement('div'))
    expect(editor.view.dom.querySelector('[class*="tiptap-invisible-character"]')).toBeTruthy()
    editor.unmount()
    editor.mount(document.createElement('div'))
    expect(editor.view.dom.querySelector('[class*="tiptap-invisible-character"]')).toBeTruthy()
  } finally {
    editor.destroy()
  }
})

describe('InvisibleCharacters', () => {
  let editor: Editor

  beforeEach(() => {
    const element = document.createElement('div')
    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [Document, Paragraph, Heading, Text, InvisibleCharacters, HardBreak],
      content:
        '<h1>This is a heading.</h1><p>This<br>is<br>a<br>paragraph.</p><p>Another paragraph.</p>',
    })
  })

  afterEach(() => {
    editor.destroy()
  })

  it('renders invisible character decorations when shown', () => {
    editor.commands.showInvisibleCharacters()
    const decorations = editor.view.dom.querySelectorAll('[class*="tiptap-invisible-character"]')
    expect(decorations.length).toBeGreaterThan(0)
  })
})
