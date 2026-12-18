import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import HardBreak from '@tiptap/extension-hard-break'
import Heading from '@tiptap/extension-heading'
import InvisibleCharacters from '@tiptap/extension-invisible-characters'
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test'

describe('InvisibleCharacters', () => {
  let editor: Editor

  beforeEach(() => {
    const element = document.createElement('div')
    document.body.appendChild(element)
    editor = new Editor({
      element,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        Heading,
        TextExtension,
        InvisibleCharacters,
        HardBreak,
      ],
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
