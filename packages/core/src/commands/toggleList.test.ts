import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Node } from '../Node.js'

const ListItem = Node.create({
  name: 'listItem',
  content: 'paragraph',
  parseHTML() {
    return [{ tag: 'li' }]
  },
  renderHTML() {
    return ['li', 0]
  },
})

const BulletList = Node.create({
  name: 'bulletList',
  group: 'block',
  content: 'listItem+',
  parseHTML() {
    return [{ tag: 'ul' }]
  },
  renderHTML() {
    return ['ul', 0]
  },
})

const OrderedList = Node.create({
  name: 'orderedList',
  group: 'block',
  content: 'listItem+',
  addAttributes() {
    return {
      start: {
        default: 1,
      },
    }
  },
  parseHTML() {
    return [{ tag: 'ol' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['ol', HTMLAttributes, 0]
  },
})

const createEditor = (content: string) =>
  new Editor({
    extensions: [Document, Paragraph, Text, BulletList, OrderedList, ListItem],
    content,
  })

describe('toggleList', () => {
  it('uses the provided attributes when changing the list type', () => {
    const editor = createEditor('<ul><li><p>a</p></li></ul>')

    editor.commands.setTextSelection(4)

    expect(editor.commands.toggleList('orderedList', 'listItem', false, { start: 5 })).toBe(true)
    expect(editor.getJSON().content?.[0]?.attrs?.start).toBe(5)
  })
})
