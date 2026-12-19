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
  group: 'block list',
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
  group: 'block list',
  content: 'listItem+',
  addAttributes() {
    return {
      start: {
        default: 1,
        parseHTML: element => Number(element.getAttribute('start') ?? 1),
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

  it('keeps a different start value when an adjacent list cannot be merged', () => {
    const editor = createEditor(
      '<ol start="1"><li><p>before</p></li></ol><ul><li><p>after</p></li></ul>',
    )
    let selection = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'after') {
        selection = pos + 1
      }
    })

    editor.commands.setTextSelection(selection)

    expect(editor.commands.toggleList('orderedList', 'listItem', false, { start: 5 })).toBe(true)

    const lists = editor.getJSON().content?.filter(node => node.type === 'orderedList')

    expect(lists).toHaveLength(2)
    expect(lists?.[0]?.attrs?.start).toBe(1)
    expect(lists?.[1]?.attrs?.start).toBe(5)
  })
})
