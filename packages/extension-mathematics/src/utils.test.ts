import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { InlineMath } from './extensions/InlineMath.js'
import { migrateMathStrings } from './utils.js'

describe('migrateMathStrings', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  it('migrates every occurrence of a repeated math string', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, InlineMath],
      content: '<p>$x$ and $x$</p>',
    })

    migrateMathStrings(editor)

    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'inlineMath', attrs: { latex: 'x' } },
            { type: 'text', text: ' and ' },
            { type: 'inlineMath', attrs: { latex: 'x' } },
          ],
        },
      ],
    })
  })

  it('migrates distinct math strings in the same text node', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, InlineMath],
      content: '<p>$x$ and $y$</p>',
    })

    migrateMathStrings(editor)

    const latex = editor
      .getJSON()
      .content?.[0].content?.filter(node => node.type === 'inlineMath')
      .map(node => node.attrs?.latex)

    expect(latex).toEqual(['x', 'y'])
  })

  it('does not migrate capture groups of a non-global regex', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, InlineMath],
      content: '<p>$x$</p>',
    })

    migrateMathStrings(editor, /\$(.+?)\$/)

    expect(editor.getJSON().content?.[0].content).toEqual([
      { type: 'inlineMath', attrs: { latex: 'x' } },
    ])
  })
})
