import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

const MenuBar = ({ editor }) => {
  const editorState = useEditorState({
    editor,
    selector: ctx => ({
      canInsertTable: ctx.editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
      canAddRowBefore: ctx.editor.can().addRowBefore(),
      canAddRowAfter: ctx.editor.can().addRowAfter(),
      canAddColumnBefore: ctx.editor.can().addColumnBefore(),
      canAddColumnAfter: ctx.editor.can().addColumnAfter(),
      canDeleteRow: ctx.editor.can().deleteRow(),
      canDeleteColumn: ctx.editor.can().deleteColumn(),
      canMergeCells: ctx.editor.can().mergeCells(),
      canSplitCell: ctx.editor.can().splitCell(),
      canToggleHeaderRow: ctx.editor.can().toggleHeaderRow(),
      canToggleHeaderColumn: ctx.editor.can().toggleHeaderColumn(),
      canDeleteTable: ctx.editor.can().deleteTable(),
    }),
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
          onClick={() => editor.chain().focus().mergeCells().run()}
          disabled={!editorState.canMergeCells}
        >
          Merge cells
        </button>
        <button
          onClick={() => editor.chain().focus().splitCell().run()}
          disabled={!editorState.canSplitCell}
        >
          Split cell
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeaderRow().run()}
          disabled={!editorState.canToggleHeaderRow}
        >
          Toggle header row
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeaderColumn().run()}
          disabled={!editorState.canToggleHeaderColumn}
        >
          Toggle header column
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
    extensions: [
      Document,
      Paragraph,
      Text,
      Gapcursor,
      TableKit.configure({
        table: { resizable: true },
      }),
    ],
    content: `
        <p>Click into the table, or put the cursor here and insert a new one.</p>
        <table>
          <tbody>
            <tr>
              <th colwidth="220">Task</th>
              <th colwidth="140">Owner</th>
              <th colspan="2">Dates</th>
            </tr>
            <tr>
              <td colwidth="220">Write the brief</td>
              <td colwidth="140">Maria</td>
              <td>Mar 3</td>
              <td>Mar 7</td>
            </tr>
            <tr>
              <td colwidth="220">Review the designs</td>
              <td colwidth="140">Jonas</td>
              <td>Mar 10</td>
              <td>Mar 12</td>
            </tr>
            <tr>
              <td colwidth="220">Build the prototype</td>
              <td colwidth="140">Aisha</td>
              <td>Mar 13</td>
              <td>Mar 28</td>
            </tr>
            <tr>
              <td colwidth="220">Test with users</td>
              <td colwidth="140">Tom</td>
              <td>Mar 31</td>
              <td>Apr 4</td>
            </tr>
          </tbody>
        </table>
      `,
  })

  return (
    <>
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </>
  )
}
