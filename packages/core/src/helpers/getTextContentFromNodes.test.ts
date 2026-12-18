import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import Mention from '@tiptap/extension-mention'
import { Node as PMNode } from '@tiptap/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import { getSchemaByResolvedExtensions } from './getSchemaByResolvedExtensions.js'
import { getTextContentFromNodes } from './getTextContentFromNodes.js'

describe(getTextContentFromNodes.name, () => {
  it('gets text', () => {
    const schema = getSchemaByResolvedExtensions([
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Mention.configure({ renderText: ({ node }) => `@${node.attrs.label ?? 'Unknown'}` }),
    ])

    const doc = PMNode.fromJSON(schema, {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Start ' },
            { type: 'mention', attrs: { id: 1, label: 'Mention' } },
            { type: 'text', text: ' End' },
          ],
        },
      ],
    })

    const pos = doc.resolve(12)

    const text = getTextContentFromNodes(pos)

    expect(text).toBe('Start @Mention End')
  })
})
