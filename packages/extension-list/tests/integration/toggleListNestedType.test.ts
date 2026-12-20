import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { BulletList, ListItem, OrderedList } from '../../src/index.js'

describe('toggleList on nested lists', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  it('converts nested lists to the toggled list type', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, BulletList, OrderedList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'Outer' }] },
                  {
                    type: 'bulletList',
                    content: [
                      {
                        type: 'listItem',
                        content: [
                          { type: 'paragraph', content: [{ type: 'text', text: 'Inner' }] },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()
    editor.commands.toggleOrderedList()

    const json = editor.getJSON()

    expect(json.content?.[0]?.type).toBe('orderedList')
    expect(json.content?.[0]?.content?.[0]?.content?.[1]?.type).toBe('orderedList')
  })
})
