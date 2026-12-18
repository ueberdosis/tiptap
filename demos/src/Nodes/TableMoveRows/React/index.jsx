import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { isInTable, selectedRect } from '@tiptap/pm/tables'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

// The index of the cursor's row and column, and the table's size, or null outside a table.
const getCursorCell = state => {
  if (!isInTable(state)) {
    return null
  }

  const { top, left, map } = selectedRect(state)

  return { row: top, column: left, rows: map.height, columns: map.width }
}

// A merged cell can tie the cursor's row or column to its neighbors, and a move takes the
// whole block. The target is the first line outside that block, or null at the table's edge.
const findMoveTarget = (canMove, from, step, count) => {
  for (let to = from + step; to >= 0 && to < count; to += step) {
    if (canMove(to)) {
      return to
    }
  }

  return null
}

const getMoveTargets = (editor, cell) => {
  if (!cell) {
    return { up: null, down: null, left: null, right: null }
  }

  const canMoveRow = to => editor.can().moveRow({ from: cell.row, to, select: false })
  const canMoveColumn = to => editor.can().moveColumn({ from: cell.column, to, select: false })

  return {
    up: findMoveTarget(canMoveRow, cell.row, -1, cell.rows),
    down: findMoveTarget(canMoveRow, cell.row, 1, cell.rows),
    left: findMoveTarget(canMoveColumn, cell.column, -1, cell.columns),
    right: findMoveTarget(canMoveColumn, cell.column, 1, cell.columns),
  }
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
        moveTargets: getMoveTargets(ctx.editor, cell),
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

  const { cell, moveTargets } = editorState

  return (
    <div className="control-group">
      <div className="button-group">
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .moveRow({ from: cell.row, to: moveTargets.up, select: false })
              .run()
          }
          disabled={moveTargets?.up == null}
        >
          Move row up
        </button>
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .moveRow({ from: cell.row, to: moveTargets.down, select: false })
              .run()
          }
          disabled={moveTargets?.down == null}
        >
          Move row down
        </button>
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .moveColumn({ from: cell.column, to: moveTargets.left, select: false })
              .run()
          }
          disabled={moveTargets?.left == null}
        >
          Move column left
        </button>
        <button
          onClick={() =>
            editor
              .chain()
              .focus()
              .moveColumn({ from: cell.column, to: moveTargets.right, select: false })
              .run()
          }
          disabled={moveTargets?.right == null}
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
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
    </>
  )
}
