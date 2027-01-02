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

  const content = '<ul><li><p>Outer</p><ul><li><p>Inner</p></li></ul></li></ul>'

  it('converts nested lists to the toggled list type', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, BulletList, OrderedList],
      content,
    })

    editor.commands.selectAll()
    editor.commands.toggleOrderedList()

    expect(editor.getHTML()).toBe('<ol><li><p>Outer</p><ol><li><p>Inner</p></li></ol></li></ol>')
  })

  it('leaves nested lists alone when their parent requires a bullet list', () => {
    const RestrictedItem = ListItem.extend({ content: 'paragraph bulletList*' })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, RestrictedItem, BulletList, OrderedList],
      content,
    })

    editor.commands.selectAll()
    editor.commands.toggleOrderedList()

    expect(editor.getHTML()).toBe('<ol><li><p>Outer</p><ul><li><p>Inner</p></li></ul></li></ol>')
  })

  it('preserves attributes shared by both list types', () => {
    const CustomBulletList = BulletList.extend({
      addAttributes() {
        return { ...this.parent?.(), label: { default: null } }
      },
    })
    const CustomOrderedList = OrderedList.extend({
      addAttributes() {
        return { ...this.parent?.(), label: { default: null } }
      },
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, CustomBulletList, CustomOrderedList],
      content: '<ul label="a"><li><p>Outer</p><ul label="b"><li><p>Inner</p></li></ul></li></ul>',
    })

    editor.commands.selectAll()
    editor.commands.toggleOrderedList()

    expect(editor.$nodes('orderedList')?.map(list => list.attributes.label)).toEqual(['a', 'b'])
  })

  it('does not convert the outer list when toggling an inner list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, BulletList, OrderedList],
      content,
    })

    editor.commands.setTextSelection(editor.$nodes('paragraph')![1].from)
    editor.commands.toggleOrderedList()

    expect(editor.getHTML()).toBe('<ul><li><p>Outer</p><ol><li><p>Inner</p></li></ol></li></ul>')
  })
})
