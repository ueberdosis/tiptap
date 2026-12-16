import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { BulletList, ListItem } from '@tiptap/extension-list'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { BlockMath } from './BlockMath.js'
import { InlineMath } from './InlineMath.js'

describe('BlockMath', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  describe('input rule', () => {
    it('replaces an empty host paragraph instead of leaving it behind', () => {
      editor = new Editor({
        extensions: [DocumentExtension, ParagraphExtension, TextExtension, BlockMath],
        content: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: '$$$x^2$$' }] }],
        },
      })

      editor.commands.setTextSelection(editor.state.doc.content.size)

      editor.view.someProp('handleTextInput', f =>
        f(editor.view, editor.state.selection.from, editor.state.selection.from, '$'),
      )

      expect(editor.getJSON()).toEqual({
        type: 'doc',
        content: [{ type: 'blockMath', attrs: { latex: 'x^2' } }],
      })
    })

    it('inserts a sibling block math node inside a list item without breaking the schema', () => {
      editor = new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          BulletList,
          ListItem,
          BlockMath,
        ],
        content: {
          type: 'doc',
          content: [
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [{ type: 'paragraph', content: [{ type: 'text', text: '$$$x^2$$' }] }],
                },
              ],
            },
          ],
        },
      })

      editor.commands.setTextSelection(editor.state.doc.content.size - 3)

      editor.view.someProp('handleTextInput', f =>
        f(editor.view, editor.state.selection.from, editor.state.selection.from, '$'),
      )

      expect(editor.getJSON()).toEqual({
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [{ type: 'paragraph' }, { type: 'blockMath', attrs: { latex: 'x^2' } }],
              },
            ],
          },
        ],
      })
    })

    it('does not fire when the match would not start at the textblock start', () => {
      editor = new Editor({
        extensions: [DocumentExtension, ParagraphExtension, TextExtension, BlockMath],
        content: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello $$$x^2$$' }] }],
        },
      })

      editor.commands.setTextSelection(editor.state.doc.content.size)

      const handled = editor.view.someProp('handleTextInput', f =>
        f(editor.view, editor.state.selection.from, editor.state.selection.from, '$'),
      )

      expect(handled).toBeFalsy()
      expect(editor.getJSON()).toEqual({
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello $$$x^2$$' }] }],
      })
    })
  })

  describe('updateBlockMath', () => {
    function createEditor(latex: string) {
      return new Editor({
        extensions: [DocumentExtension, ParagraphExtension, TextExtension, BlockMath],
        content: {
          type: 'doc',
          content: [{ type: 'blockMath', attrs: { latex } }],
        },
      })
    }

    it('clears the latex attribute when given an empty string', () => {
      editor = createEditor('x^2')

      editor.commands.updateBlockMath({ latex: '', pos: 0 })

      expect(editor.state.doc.firstChild?.attrs.latex).toBe('')
    })

    it('updates a block inserted and selected earlier in the chain', () => {
      editor = new Editor({
        extensions: [DocumentExtension, ParagraphExtension, TextExtension, BlockMath],
      })

      const updated = editor
        .chain()
        .insertBlockMath({ latex: 'x', pos: 0 })
        .setNodeSelection(0)
        .updateBlockMath({ latex: 'y' })
        .run()

      expect(updated).toBe(true)
      expect(editor.state.doc.firstChild?.attrs.latex).toBe('y')
    })

    it('matches updateInlineMath behavior when clearing latex with an empty string', () => {
      const blockEditor = createEditor('x^2')
      blockEditor.commands.updateBlockMath({ latex: '', pos: 0 })
      const blockEmpty = blockEditor.state.doc.firstChild?.attrs.latex
      blockEditor.destroy()

      const inlineEditor = new Editor({
        extensions: [DocumentExtension, ParagraphExtension, TextExtension, InlineMath],
        content: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'inlineMath', attrs: { latex: 'x^2' } }],
            },
          ],
        },
      })
      const inlinePos = 1
      inlineEditor.commands.updateInlineMath({ latex: '', pos: inlinePos })
      const inlineEmpty = inlineEditor.state.doc.nodeAt(inlinePos)?.attrs.latex
      inlineEditor.destroy()

      expect(blockEmpty).toBe(inlineEmpty)
    })
  })
})
