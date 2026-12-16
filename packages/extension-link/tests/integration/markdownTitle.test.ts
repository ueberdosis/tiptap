import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import Link from '@tiptap/extension-link'
import { MarkdownManager } from '@tiptap/markdown'
import { describe, expect, it } from 'vite-plus/test'

describe('link title in markdown', () => {
  const markdownManager = new MarkdownManager({
    extensions: [DocumentExtension, ParagraphExtension, TextExtension, Link],
  })

  it('keeps a link whose title contains quotes and a backslash after a round trip', () => {
    const doc = markdownManager.parse('[docs](https://tiptap.dev "the \\"new\\" docs \\\\*")')
    const reparsed = markdownManager.parse(markdownManager.serialize(doc))

    expect(reparsed.content).toEqual([
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'docs',
            marks: [
              { type: 'link', attrs: { href: 'https://tiptap.dev', title: 'the "new" docs \\*' } },
            ],
          },
        ],
      },
    ])
  })
})
