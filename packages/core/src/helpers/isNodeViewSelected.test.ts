import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Node } from '../Node.js'
import { isNodeViewSelected } from './isNodeViewSelected.js'

const BlockWithContent = Node.create({
  name: 'blockWithContent',
  group: 'block',
  content: 'text*',

  parseHTML() {
    return [{ tag: 'block-with-content' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['block-with-content', HTMLAttributes, 0]
  },
})

const AtomBlock = Node.create({
  name: 'atomBlock',
  group: 'block',
  atom: true,

  parseHTML() {
    return [{ tag: 'atom-block' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['atom-block', HTMLAttributes]
  },
})

describe('isNodeViewSelected', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  it('returns true when a NodeSelection wraps the node', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, AtomBlock],
      content: '<atom-block></atom-block>',
    })

    const pos = 0
    const node = editor.state.doc.nodeAt(pos)!
    editor.view.dispatch(editor.state.tr.setSelection(NodeSelection.create(editor.state.doc, pos)))

    expect(
      isNodeViewSelected({
        selection: editor.state.selection,
        pos,
        nodeSize: node.nodeSize,
      }),
    ).toBe(true)
  })

  it('returns true when a TextSelection fully engulfs the node', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, BlockWithContent],
      content: '<block-with-content>hello</block-with-content>',
    })

    const pos = 0
    const node = editor.state.doc.nodeAt(pos)!
    // Selection from before the node to after it.
    editor.view.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 0, node.nodeSize)),
    )

    expect(
      isNodeViewSelected({
        selection: editor.state.selection,
        pos,
        nodeSize: node.nodeSize,
      }),
    ).toBe(true)
  })

  it('respects selectedOnTextSelection when the cursor is inside the node', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, BlockWithContent],
      content: '<block-with-content>hello</block-with-content>',
    })

    const pos = 0
    const node = editor.state.doc.nodeAt(pos)!
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 3)))

    expect(
      isNodeViewSelected({
        selection: editor.state.selection,
        pos,
        nodeSize: node.nodeSize,
      }),
    ).toBe(false)

    expect(
      isNodeViewSelected({
        selection: editor.state.selection,
        pos,
        nodeSize: node.nodeSize,
        selectedOnTextSelection: true,
      }),
    ).toBe(true)
  })

  it('returns false when selection is outside, at boundaries, or partially overlapping even with selectedOnTextSelection enabled', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, BlockWithContent],
      content: '<block-with-content>hello</block-with-content><p>world</p>',
    })

    const pos = 0
    const node = editor.state.doc.nodeAt(pos)!
    const selections = [
      TextSelection.create(editor.state.doc, node.nodeSize + 2),
      TextSelection.create(editor.state.doc, pos),
      TextSelection.create(editor.state.doc, pos + node.nodeSize),
      TextSelection.create(editor.state.doc, 2, node.nodeSize + 2),
    ]

    for (const selection of selections) {
      editor.view.dispatch(editor.state.tr.setSelection(selection))
      expect(
        isNodeViewSelected({
          selection: editor.state.selection,
          pos,
          nodeSize: node.nodeSize,
          selectedOnTextSelection: true,
        }),
      ).toBe(false)
    }
  })
})
