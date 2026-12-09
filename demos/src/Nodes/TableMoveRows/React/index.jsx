import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { isInTable, selectedRect } from '@tiptap/pm/tables'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

// The index of the cursor's row and column, or null outside a table. A merged cell ends
// before `bottom` and `right`, so they are the row below it and the column right of it.
const getCursorCell = state => {
  if (!isInTable(state)) {
    return null
  }

  const { top, left, bottom, right } = selectedRect(state)

  return { row: top, column: left, bottom, right }
}

const MenuBar = ({ editor }) => {
  const editorState = useEditorState({
    editor,
    selector: ctx => {
      // The editor does not exist yet on the first render.
      if (!ctx.editor) {
        return {}
      }

      const cell = getCursorCell(ctx.editor.state)

      return {
        cell,
        canMoveRowUp:
          !!cell && ctx.editor.can().moveRow({ from: cell.row, to: cell.row - 1, select: false }),
        canMoveRowDown:
          !!cell && ctx.editor.can().moveRow({ from: cell.row, to: cell.bottom, select: false }),
        canMoveColumnLeft:
          !!cell &&
          ctx.editor.can().moveColumn({ from: cell.column, to: cell.column - 1, select: false }),
        canMoveColumnRight:
          !!cell &&
          ctx.editor.can().moveColumn({ from: cell.column, to: cell.right, select: false }),
        canDuplicateRow:
          !!cell && ctx.editor.can().duplicateRow({ index: cell.row, select: false }),
        canDuplicateColumn:
          !!cell && ctx.editor.can().duplicateColumn({ index: cell.column, select: false }),
      }
    },
  })

  if (!editor) {
    return null
  }

  const { cell } = editorState

  return (
    <div className="control-group">
      <div className="button-group">
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .moveRow({ from: cell.row, to: cell.row - 1, select: false })
              .run()
          }
          disabled={!editorState.canMoveRowUp}
        >
          Move row up
        </button>
        <button
          onClick={() =>
            editor.chain().focus().moveRow({ from: cell.row, to: cell.bottom, select: false }).run()
          }
          disabled={!editorState.canMoveRowDown}
        >
          Move row down
        </button>
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .moveColumn({ from: cell.column, to: cell.column - 1, select: false })
              .run()
          }
          disabled={!editorState.canMoveColumnLeft}
        >
          Move column left
        </button>
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .moveColumn({ from: cell.column, to: cell.right, select: false })
              .run()
          }
          disabled={!editorState.canMoveColumnRight}
        >
          Move column right
        </button>
        <button
          onClick={() =>
            editor.chain().focus().duplicateRow({ index: cell.row, select: false }).run()
          }
          disabled={!editorState.canDuplicateRow}
        >
          Duplicate row
        </button>
        <button
          onClick={() =>
            editor.chain().focus().duplicateColumn({ index: cell.column, select: false }).run()
          }
          disabled={!editorState.canDuplicateColumn}
        >
          Duplicate column
        </button>
      </div>
    </div>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Click a cell, then move its row or column, or duplicate it. The cursor stays in the cell, so you can click again to move it further.</p>
        <table>
          <tbody>
            <tr>
              <th>Step</th>
              <th>Owner</th>
              <th>Due</th>
            </tr>
            <tr>
              <td>Write the brief</td>
              <td>Maria</td>
              <td>Mar 7</td>
            </tr>
            <tr>
              <td>Review the designs</td>
              <td>Jonas</td>
              <td>Mar 12</td>
            </tr>
            <tr>
              <td>Build the prototype</td>
              <td>Aisha</td>
              <td>Mar 28</td>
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
