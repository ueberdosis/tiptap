import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

const MenuBar = ({ editor }) => {
  const editorState = useEditorState({
    editor,
    selector: ctx => {
      // The editor does not exist yet on the first render.
      if (!ctx.editor) {
        return {}
      }

      return {
        canAlignLeft: ctx.editor.can().setCellAttribute('align', 'left'),
        canAlignCenter: ctx.editor.can().setCellAttribute('align', 'center'),
        canAlignRight: ctx.editor.can().setCellAttribute('align', 'right'),
        canSetBackground: ctx.editor.can().setCellAttribute('backgroundColor', '#fef3c7'),
        canRemoveBackground: ctx.editor.can().setCellAttribute('backgroundColor', null),
        canCenterOnYellow: ctx.editor
          .can()
          .setCellAttributes({ align: 'center', backgroundColor: '#fef3c7' }),
        canAlignTop: ctx.editor.can().setCellAttribute('verticalAlign', 'top'),
        canAlignMiddle: ctx.editor.can().setCellAttribute('verticalAlign', 'middle'),
        canAlignBottom: ctx.editor.can().setCellAttribute('verticalAlign', 'bottom'),
      }
    },
  })

  if (!editor) {
    return null
  }

  return (
    <div className="control-group">
      <div className="button-group">
        <button
          onClick={() => editor.chain().focus().setCellAttribute('align', 'left').run()}
          disabled={!editorState.canAlignLeft}
        >
          Align left
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('align', 'center').run()}
          disabled={!editorState.canAlignCenter}
        >
          Align center
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('align', 'right').run()}
          disabled={!editorState.canAlignRight}
        >
          Align right
        </button>
      </div>
      <div className="button-group">
        <button
          onClick={() => editor.chain().focus().setCellAttribute('verticalAlign', 'top').run()}
          disabled={!editorState.canAlignTop}
        >
          Top
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('verticalAlign', 'middle').run()}
          disabled={!editorState.canAlignMiddle}
        >
          Middle
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('verticalAlign', 'bottom').run()}
          disabled={!editorState.canAlignBottom}
        >
          Bottom
        </button>
      </div>
      <div className="button-group">
        <button
          onClick={() =>
            editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
          }
          disabled={!editorState.canSetBackground}
        >
          Yellow background
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('backgroundColor', null).run()}
          disabled={!editorState.canRemoveBackground}
        >
          Remove background
        </button>
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .setCellAttributes({ align: 'center', backgroundColor: '#fef3c7' })
              .run()
          }
          disabled={!editorState.canCenterOnYellow}
        >
          Center on yellow
        </button>
      </div>
    </div>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Click a cell or drag across several, then align their text or give them a background color. Top, Middle and Bottom move the text within the height of its row.</p>
        <table>
          <tbody>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
            <tr>
              <td>Notebook, A5, dotted pages, with a hard cover and a ribbon to mark the page</td>
              <td>2</td>
              <td>€4.50</td>
            </tr>
            <tr>
              <td>Pens, pack of 10</td>
              <td>1</td>
              <td>€3.20</td>
            </tr>
            <tr>
              <td>Sticky notes</td>
              <td>5</td>
              <td>€1.80</td>
            </tr>
          </tbody>
        </table>
      `,
  })

  return (
    <>
      <MenuBar editor={editor} />
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
    </>
  )
}
