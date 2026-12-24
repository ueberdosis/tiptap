import { Bold } from '@tiptap/extension-bold'
import { Code } from '@tiptap/extension-code'
import { Document } from '@tiptap/extension-document'
import { Paragraph } from '@tiptap/extension-paragraph'
import Strike from '@tiptap/extension-strike'
import { Text } from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { MarkdownManager } from '../../src/MarkdownManager.js'

describe('Code mark serialization order', () => {
  const markdownManager = new MarkdownManager({
    extensions: [
      Document,
      Paragraph,
      Text,
      Bold,
      Strike,
      Code.extend({ excludes: '', priority: 101 }),
    ],
  })

  it('keeps inline code inside other marks regardless of priority', () => {
    const markdown = '~~`x`~~ and **`y`**'

    expect(markdownManager.serialize(markdownManager.parse(markdown))).toBe(markdown)
  })
})
