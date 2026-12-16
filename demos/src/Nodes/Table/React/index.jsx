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

// can() returns true for deleteRow() and deleteColumn() even when the selection covers every
// row or every column, where both commands do nothing. Compare the selection with the table.
const deletableLines = state => {
  if (!isInTable(state)) {
    return { row: false, column: false }
  }

  const { top, bottom, left, right, map } = selectedRect(state)

  return { row: bottom - top < map.height, column: right - left < map.width }
}

const Sidebar = ({ editor }) => {
  const editorState = useEditorState({
    editor,
    selector: ctx => {
      // The editor does not exist yet on the first render.
      if (!ctx.editor) {
        return {}
      }

      const cell = getCursorCell(ctx.editor.state)
      const deletable = deletableLines(ctx.editor.state)

      return {
        cell,
        moveTargets: getMoveTargets(ctx.editor, cell),
        canInsertTable: ctx.editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
        canDeleteTable: ctx.editor.can().deleteTable(),
        canAddRowBefore: ctx.editor.can().addRowBefore(),
        canAddRowAfter: ctx.editor.can().addRowAfter(),
        canDuplicateRow:
          !!cell && ctx.editor.can().duplicateRow({ index: cell.row, select: false }),
        canDeleteRow: deletable.row,
        canAddColumnBefore: ctx.editor.can().addColumnBefore(),
        canAddColumnAfter: ctx.editor.can().addColumnAfter(),
        canDuplicateColumn:
          !!cell && ctx.editor.can().duplicateColumn({ index: cell.column, select: false }),
        canDeleteColumn: deletable.column,
        canMergeCells: ctx.editor.can().mergeCells(),
        canSplitCell: ctx.editor.can().splitCell(),
        canClearCells: ctx.editor.can().clearCells(),
        canToggleHeaderCell: ctx.editor.can().toggleHeaderCell(),
        canToggleHeaderRow: ctx.editor.can().toggleHeaderRow(),
        canToggleHeaderColumn: ctx.editor.can().toggleHeaderColumn(),
      }
    },
  })

  const { cell, moveTargets } = editorState

  return (
    <div className="sidebar-options">
      <div className="label-large">Table</div>
      <div className="button-group" role="group" aria-label="Table">
        <button
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
          disabled={!editorState.canInsertTable}
        >
          Insert table
        </button>
        <button
          onClick={() => editor.chain().focus().deleteTable().run()}
          disabled={!editorState.canDeleteTable}
        >
          Delete table
        </button>
      </div>

      <div className="label-large">Rows</div>
      <div className="button-group" role="group" aria-label="Rows">
        <button
          onClick={() => editor.chain().focus().addRowBefore().run()}
          disabled={!editorState.canAddRowBefore}
        >
          Add above
        </button>
        <button
          onClick={() => editor.chain().focus().addRowAfter().run()}
          disabled={!editorState.canAddRowAfter}
        >
          Add below
        </button>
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
          Move up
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
          Move down
        </button>
        <button
          onClick={() =>
            editor.chain().focus().duplicateRow({ index: cell.row, select: false }).run()
          }
          disabled={!editorState.canDuplicateRow}
        >
          Duplicate
        </button>
        <button
          onClick={() => editor.chain().focus().deleteRow().run()}
          disabled={!editorState.canDeleteRow}
        >
          Delete
        </button>
      </div>

      <div className="label-large">Columns</div>
      <div className="button-group" role="group" aria-label="Columns">
        <button
          onClick={() => editor.chain().focus().addColumnBefore().run()}
          disabled={!editorState.canAddColumnBefore}
        >
          Add left
        </button>
        <button
          onClick={() => editor.chain().focus().addColumnAfter().run()}
          disabled={!editorState.canAddColumnAfter}
        >
          Add right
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
          Move left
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
          Move right
        </button>
        <button
          onClick={() =>
            editor.chain().focus().duplicateColumn({ index: cell.column, select: false }).run()
          }
          disabled={!editorState.canDuplicateColumn}
        >
          Duplicate
        </button>
        <button
          onClick={() => editor.chain().focus().deleteColumn().run()}
          disabled={!editorState.canDeleteColumn}
        >
          Delete
        </button>
      </div>

      <div className="label-large">Cells</div>
      <div className="button-group" role="group" aria-label="Cells">
        <button
          onClick={() => editor.chain().focus().mergeCells().run()}
          disabled={!editorState.canMergeCells}
        >
          Merge
        </button>
        <button
          onClick={() => editor.chain().focus().splitCell().run()}
          disabled={!editorState.canSplitCell}
        >
          Split
        </button>
        <button
          onClick={() => editor.chain().focus().clearCells().run()}
          disabled={!editorState.canClearCells}
        >
          Clear
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeaderCell().run()}
          disabled={!editorState.canToggleHeaderCell}
        >
          Header cell
        </button>
      </div>

      <div className="label-large">Header</div>
      <div className="button-group" role="group" aria-label="Header">
        <button
          onClick={() => editor.chain().focus().toggleHeaderRow().run()}
          disabled={!editorState.canToggleHeaderRow}
        >
          Header row
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeaderColumn().run()}
          disabled={!editorState.canToggleHeaderColumn}
        >
          Header column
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
        table: { resizable: true, rowResizable: true, markCursorCell: true },
      }),
    ],
    content: `
        <p>Click a cell and use the buttons on the right. Drag across cells to select them, and drag a column border or the bottom of a row to resize it.</p>
        <table>
          <tbody>
            <tr>
              <th colwidth="220">Task</th>
              <th colwidth="140">Owner</th>
              <th colspan="2" colwidth="100,100">Dates</th>
            </tr>
            <tr>
              <td colwidth="220">Write the brief</td>
              <td colwidth="140">Maria</td>
              <td colwidth="100">Mar 3</td>
              <td colwidth="100">Mar 7</td>
            </tr>
            <tr>
              <td colwidth="220">Review the designs</td>
              <td colwidth="140">Jonas</td>
              <td colwidth="100">Mar 10</td>
              <td colwidth="100">Mar 12</td>
            </tr>
            <tr>
              <td colwidth="220">Build the prototype</td>
              <td colwidth="140">Aisha</td>
              <td colwidth="100">Mar 13</td>
              <td colwidth="100">Mar 28</td>
            </tr>
            <tr>
              <td colwidth="220">Test with users</td>
              <td colwidth="140">Tom</td>
              <td colwidth="100">Mar 31</td>
              <td colwidth="100">Apr 4</td>
            </tr>
          </tbody>
        </table>
      `,
  })

  if (!editor) {
    return null
  }

  return (
    <div className="col-group">
      <div className="main">
        <EditorView editor={editor}>
          <EditorContent />
        </EditorView>
      </div>
      <div className="sidebar">
        <Sidebar editor={editor} />
      </div>
    </div>
  )
}
