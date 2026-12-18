import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import Heading from '@tiptap/extension-heading'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { TableOfContents } from './tableOfContents.js'
import { getHierarchicalIndexes } from './utils.js'

describe('TableOfContents', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('refreshes anchor DOM references after remount without a content change', () => {
    editor = new Editor({
      element: document.createElement('div'),
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Heading, TableOfContents],
      content: {
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 1, id: 'intro', 'data-toc-id': 'intro' },
            content: [{ type: 'text', text: 'Intro' }],
          },
        ],
      },
    })

    const originalAnchor = editor.storage.tableOfContents.anchors[0]
    const doc = editor.state.doc

    editor.unmount()
    editor.mount(document.createElement('div'))

    expect(editor.state.doc).toBe(doc)
    expect(editor.storage.tableOfContents.anchors[0]).not.toBe(originalAnchor)
    expect(editor.storage.tableOfContents.anchors[0]).toBe(editor.view.dom.querySelector('h1'))
  })

  it('keeps a heading under the closest earlier heading with a lower level', () => {
    const levels = (content: string) => {
      editor?.destroy()
      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Heading,
          TableOfContents,
        ],
        content,
      })
      return editor.storage.tableOfContents.content.map(item => item.level)
    }

    expect(levels('<h1>A</h1><h3>B</h3><h2>C</h2>')).toEqual([1, 2, 2])
    expect(levels('<h1>A</h1><h2>B</h2><h4>C</h4><h3>D</h3>')).toEqual([1, 2, 3, 3])
    expect(levels('<h1>A</h1><h2>B</h2><h3>C</h3><h2>D</h2><h1>E</h1>')).toEqual([1, 2, 3, 2, 1])
  })

  it('numbers hierarchical indexes after a skipped heading level', () => {
    editor = new Editor({
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Heading,
        TableOfContents.configure({ getIndex: getHierarchicalIndexes }),
      ],
      content: '<h1>A</h1><h3>B</h3><h2>C</h2><h3>D</h3>',
    })

    expect(
      editor.storage.tableOfContents.content.map(item => [item.level, item.itemIndex]),
    ).toEqual([
      [1, 1],
      [2, 1],
      [2, 2],
      [3, 1],
    ])
  })
})
