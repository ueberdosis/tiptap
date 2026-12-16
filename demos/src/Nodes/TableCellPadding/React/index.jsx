import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

const ROOMY_PADDING = { top: 12, right: 16, bottom: 12, left: 16 }
const INDENT = { left: 24 }

const findPadding = editor => {
  const { $from } = editor.state.selection
  let cell = null

  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)

    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
      cell = node
    }

    if (node.type.name === 'table') {
      return `table cellPadding: ${JSON.stringify(node.attrs.cellPadding)}, cell padding: ${JSON.stringify(cell?.attrs.padding ?? null)}`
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
        canSetTablePadding: ctx.editor.can().setTableCellPadding(ROOMY_PADDING),
        canResetTablePadding: ctx.editor.can().setTableCellPadding(null),
        canSetCellPadding: ctx.editor.can().setCellPadding(INDENT),
        canResetCellPadding: ctx.editor.can().setCellPadding(null),
        padding: findPadding(ctx.editor),
      }
    },
  })

  return (
    <>
      <div className="control-group">
        <div className="button-group">
          <button
            onClick={() => editor.chain().focus().setTableCellPadding(ROOMY_PADDING).run()}
            disabled={!editorState.canSetTablePadding}
          >
            Roomy table
          </button>
          <button
            onClick={() => editor.chain().focus().setTableCellPadding(null).run()}
            disabled={!editorState.canResetTablePadding}
          >
            Default table padding
          </button>
          <button
            onClick={() => editor.chain().focus().setCellPadding(INDENT).run()}
            disabled={!editorState.canSetCellPadding}
          >
            Indent cell
          </button>
          <button
            onClick={() => editor.chain().focus().setCellPadding(null).run()}
            disabled={!editorState.canResetCellPadding}
          >
            Default cell padding
          </button>
        </div>
      </div>
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
      <div className="output-group">{editorState.padding}</div>
    </>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Click a cell, then pad the whole table or indent just that cell. A cell's own padding stays when the table's changes.</p>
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
