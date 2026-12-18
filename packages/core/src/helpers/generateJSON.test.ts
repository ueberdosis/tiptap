import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { describe, expect, it } from 'vite-plus/test'

import { generateJSON } from './generateJSON.js'

describe('generateJSON', () => {
  it('generate JSON from HTML without an editor instance', () => {
    const html = '<p>Example Text</p>'

    const json = generateJSON(html, [DocumentExtension, ParagraphExtension, TextExtension])

    expect(JSON.stringify(json)).toBe(
      JSON.stringify({
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'Example Text',
              },
            ],
          },
        ],
      }),
    )
  })
})
