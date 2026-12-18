import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

const OUTER_FRAME = {
  top: '2px solid #000',
  bottom: '2px solid #000',
  start: '2px solid #000',
  end: '2px solid #000',
  insideH: 'none',
  insideV: 'none',
}
const INSIDE_LINES = {
  top: 'none',
  bottom: 'none',
  start: 'none',
  end: 'none',
  insideH: '1px solid #9ca3af',
  insideV: '1px solid #9ca3af',
}
const NO_BORDERS = {
  top: 'none',
  bottom: 'none',
  start: 'none',
  end: 'none',
  insideH: 'none',
  insideV: 'none',
}
const THICK_BOTTOM = { bottom: '2px solid #e11d48' }

const findCellBorders = editor => {
  const { $from } = editor.state.selection

  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)

    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
      return `cell borders: ${JSON.stringify(node.attrs.borders)}`
    }
  }

  return 'Put the cursor in a cell'
}

const MenuBar = ({ editor }) => {
  const editorState = useEditorState({
    editor,
    selector: ctx => {
      // The editor does not exist yet on the first render.
      if (!ctx.editor) {
        return {}
      }

      return {
        canSetOuterFrame: ctx.editor.can().setTableBorders(OUTER_FRAME),
        canSetInsideLines: ctx.editor.can().setTableBorders(INSIDE_LINES),
        canHideBorders: ctx.editor.can().setTableBorders(NO_BORDERS),
        canResetTableBorders: ctx.editor.can().setTableBorders(null),
        canSetCellBorder: ctx.editor.can().setCellBorders(THICK_BOTTOM),
        canResetCellBorders: ctx.editor.can().setCellBorders(null),
        cellBorders: findCellBorders(ctx.editor),
      }
    },
  })

  return (
    <>
      <div className="control-group">
        <div className="button-group">
          <button
            onClick={() => editor.chain().focus().setTableBorders(OUTER_FRAME).run()}
            disabled={!editorState.canSetOuterFrame}
          >
            Outer frame
          </button>
          <button
            onClick={() => editor.chain().focus().setTableBorders(INSIDE_LINES).run()}
            disabled={!editorState.canSetInsideLines}
          >
            Inside lines only
          </button>
          <button
            onClick={() => editor.chain().focus().setTableBorders(NO_BORDERS).run()}
            disabled={!editorState.canHideBorders}
          >
            No borders
          </button>
          <button
            onClick={() => editor.chain().focus().setTableBorders(null).run()}
            disabled={!editorState.canResetTableBorders}
          >
            Default table borders
          </button>
          <button
            onClick={() => editor.chain().focus().setCellBorders(THICK_BOTTOM).run()}
            disabled={!editorState.canSetCellBorder}
          >
            Thick bottom border
          </button>
          <button
            onClick={() => editor.chain().focus().setCellBorders(null).run()}
            disabled={!editorState.canResetCellBorders}
          >
            Default cell borders
          </button>
        </div>
      </div>
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
      <div className="output-group">{editorState.cellBorders}</div>
    </>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Click a cell, then change the borders of the whole table or give that cell a thick bottom border. A cell's own borders stay when the table's change.</p>
        <table>
          <tbody>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
            <tr>
              <td>Notebook</td>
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

  if (!editor) {
    return null
  }

  return <MenuBar editor={editor} />
}
