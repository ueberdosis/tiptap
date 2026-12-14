import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Color, TextStyle } from '@tiptap/extension-text-style'
import { expect, it } from 'vite-plus/test'

import { BulletList, ListItem, OrderedList } from '../../src/index.js'

it.each([
  { list: BulletList, toggleList: 'toggleBulletList' },
  { list: OrderedList, toggleList: 'toggleOrderedList' },
] as const)('$toggleList keeps the color set earlier in the chain', ({ list, toggleList }) => {
  const editor = new Editor({
    extensions: [
      Document,
      Paragraph,
      Text,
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
