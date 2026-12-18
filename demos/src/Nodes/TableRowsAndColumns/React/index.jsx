import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { isInTable, selectedRect } from '@tiptap/pm/tables'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

// can() returns true for deleteRow() and deleteColumn() even when the selection covers every
// row or every column, where both commands do nothing. Compare the selection with the table.
const deletableLines = state => {
  if (!isInTable(state)) {
    return { row: false, column: false }
  }

  const { top, bottom, left, right, map } = selectedRect(state)

  return { row: bottom - top < map.height, column: right - left < map.width }
}

const MenuBar = ({ editor }) => {
  const editorState = useEditorState({
    editor,
    selector: ctx => {
      // The editor does not exist yet on the first render.
      if (!ctx.editor) {
        return {}
      }

      const deletable = deletableLines(ctx.editor.state)

      return {
        canInsertTable: ctx.editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
        canAddRowBefore: ctx.editor.can().addRowBefore(),
        canAddRowAfter: ctx.editor.can().addRowAfter(),
        canAddColumnBefore: ctx.editor.can().addColumnBefore(),
        canAddColumnAfter: ctx.editor.can().addColumnAfter(),
        canDeleteRow: deletable.row,
        canDeleteColumn: deletable.column,
        canDeleteTable: ctx.editor.can().deleteTable(),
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
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
          disabled={!editorState.canInsertTable}
        >
          Insert table
        </button>
        <button
          onClick={() => editor.chain().focus().addRowBefore().run()}
          disabled={!editorState.canAddRowBefore}
        >
          Add row before
        </button>
        <button
          onClick={() => editor.chain().focus().addRowAfter().run()}
          disabled={!editorState.canAddRowAfter}
        >
          Add row after
        </button>
        <button
          onClick={() => editor.chain().focus().addColumnBefore().run()}
          disabled={!editorState.canAddColumnBefore}
        >
          Add column before
        </button>
        <button
          onClick={() => editor.chain().focus().addColumnAfter().run()}
          disabled={!editorState.canAddColumnAfter}
        >
          Add column after
        </button>
        <button
          onClick={() => editor.chain().focus().deleteRow().run()}
          disabled={!editorState.canDeleteRow}
        >
          Delete row
        </button>
        <button
          onClick={() => editor.chain().focus().deleteColumn().run()}
          disabled={!editorState.canDeleteColumn}
        >
          Delete column
        </button>
        <button
          onClick={() => editor.chain().focus().deleteTable().run()}
          disabled={!editorState.canDeleteTable}
        >
          Delete table
        </button>
      </div>
    </div>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Click a cell, then add a row or column next to it or delete its row or column. To insert a new table, put the cursor in the last line.</p>
        <table>
          <tbody>
            <tr>
              <th>Drink</th>
              <th>Size</th>
              <th>Price</th>
            </tr>
            <tr>
              <td>Espresso</td>
              <td>Single</td>
              <td>€2.40</td>
            </tr>
            <tr>
              <td>Cappuccino</td>
              <td>Regular</td>
              <td>€3.60</td>
            </tr>
            <tr>
              <td>Flat white</td>
              <td>Regular</td>
              <td>€3.40</td>
            </tr>
          </tbody>
        </table>
        <p>A new table goes here.</p>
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
