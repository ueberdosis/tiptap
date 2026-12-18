import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { Color, TextStyle } from '@tiptap/extension-text-style'
import { expect, it } from 'vite-plus/test'

import { BulletList, ListItem, OrderedList } from '../../src/index.js'

it.each([
  { list: BulletList, toggleList: 'toggleBulletList' },
  { list: OrderedList, toggleList: 'toggleOrderedList' },
] as const)('$toggleList keeps the color set earlier in the chain', ({ list, toggleList }) => {
  const editor = new Editor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      ListItem,
      list.configure({ keepAttributes: true }),
      TextStyle,
      Color.configure({ types: ['textStyle', 'listItem'] }),
    ],
    content: '<p>Example</p>',
  })

  editor.chain().setColor('red')[toggleList]().run()

  expect(editor.state.doc.firstChild?.firstChild?.attrs.color).toBe('red')

  editor.destroy()
})
