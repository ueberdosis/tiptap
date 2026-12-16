import {
  Editor,
  generateHTML,
  type JSONContent,
  DocumentExtension,
  ParagraphExtension,
  TextExtension,
} from '@tiptap/core'
import { describe, expect, test } from 'vite-plus/test'

import { TextAlign } from './text-align.js'

const renderParagraph = (textAlign: string) => {
  const content: JSONContent = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        attrs: { textAlign },
        content: [{ type: 'text', text: 'Example' }],
      },
    ],
  }

  return generateHTML(content, [
    DocumentExtension,
    ParagraphExtension,
    TextExtension,
    TextAlign.configure({ types: ['paragraph'] }),
  ])
}

test('toggles off an alignment set earlier in the chain', () => {
  const editor = new Editor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      TextAlign.configure({ types: ['paragraph'] }),
    ],
    content: '<p>Example</p>',
  })

  editor.chain().setTextAlign('right').toggleTextAlign('right').run()

  expect(editor.state.doc.firstChild?.attrs.textAlign).toBeNull()

  editor.destroy()
})

test('restores alignment after unsetting it in the same command callback', () => {
  const editor = new Editor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      TextAlign.configure({ types: ['paragraph'] }),
    ],
    content: '<p>Example</p>',
  })

  const result = editor
    .chain()
    .setTextAlign('right')
    .command(({ commands }) => {
      commands.unsetTextAlign()
      return commands.toggleTextAlign('right')
    })
    .run()

  expect(result).toBe(true)
  expect(editor.state.doc.firstChild?.attrs.textAlign).toBe('right')

  editor.destroy()
})

describe('text align rendering', () => {
  test('renders an allowed alignment from JSON', () => {
    expect(renderParagraph('center')).toBe('<p style="text-align: center;">Example</p>')
  })

  test('does not render extra declarations from JSON', () => {
    expect(renderParagraph('left; position: fixed')).toBe('<p>Example</p>')
  })

  test('does not render an alignment outside the allowlist', () => {
    expect(renderParagraph('start')).toBe('<p>Example</p>')
  })
})
