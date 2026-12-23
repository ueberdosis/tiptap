import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { TableOfContents } from './tableOfContents.js'
import { getHierarchicalIndexes } from './utils.js'

describe('TableOfContents', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('keeps a heading under the closest earlier heading with a lower level', async () => {
    const levels = async (content: string) => {
      editor?.destroy()
      const currentEditor = await new Promise<Editor>(resolve => {
        const created = new Editor({
          extensions: [Document, Paragraph, Text, Heading, TableOfContents],
          content,
          onCreate: () => resolve(created),
        })
        editor = created
      })
      return currentEditor.storage.tableOfContents.content.map(item => item.level)
    }

    expect(await levels('<h1>A</h1><h3>B</h3><h2>C</h2>')).toEqual([1, 2, 2])
    expect(await levels('<h1>A</h1><h2>B</h2><h4>C</h4><h3>D</h3>')).toEqual([1, 2, 3, 3])
    expect(await levels('<h1>A</h1><h2>B</h2><h3>C</h3><h2>D</h2><h1>E</h1>')).toEqual([
      1, 2, 3, 2, 1,
    ])
  })

  it('numbers hierarchical indexes after a skipped heading level', async () => {
    const currentEditor = await new Promise<Editor>(resolve => {
      const created = new Editor({
        extensions: [
          Document,
          Paragraph,
          Text,
          Heading,
          TableOfContents.configure({ getIndex: getHierarchicalIndexes }),
        ],
        content: '<h1>A</h1><h3>B</h3><h2>C</h2><h3>D</h3>',
        onCreate: () => resolve(created),
      })
      editor = created
    })

    expect(
      currentEditor.storage.tableOfContents.content.map(item => [item.level, item.itemIndex]),
    ).toEqual([
      [1, 1],
      [2, 1],
      [2, 2],
      [3, 1],
    ])
  })
})
