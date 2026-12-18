import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { CellSelection, isInTable, selectedRect } from '@tiptap/pm/tables'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

// The index of the cursor's row and column, or null outside a table.
const getCursorCell = state => {
  if (!isInTable(state)) {
    return null
  }

  const { top, left } = selectedRect(state)

  return { row: top, column: left }
}

const SELECTION_NAMES = {
  text: 'Text selection',
  all: 'The whole document is selected',
  node: 'Node selection',
  gapcursor: 'Gap cursor',
}

const describeSelection = selection => {
  if (selection instanceof CellSelection) {
    return `Cell selection: ${selection.ranges.length} cells`
  }

  return SELECTION_NAMES[selection.toJSON().type] ?? 'Other selection'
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
        selection: describeSelection(ctx.editor.state.selection),
        canSelectRow: !!cell && ctx.editor.can().selectRow({ index: cell.row }),
        canSelectColumn: !!cell && ctx.editor.can().selectColumn({ index: cell.column }),
      }
    },
  })

  if (!editor) {
    return null
  }

  const { cell } = editorState

  return (
    <>
      <div className="control-group">
        <div className="button-group">
          <button
            onClick={() => editor.chain().focus().selectRow({ index: cell.row }).run()}
            disabled={!editorState.canSelectRow}
          >
            Select row
          </button>
          <button
            onClick={() => editor.chain().focus().selectColumn({ index: cell.column }).run()}
            disabled={!editorState.canSelectColumn}
          >
            Select column
          </button>
        </div>
      </div>
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
      <div className="output-group">{editorState.selection}</div>
    </>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Drag across cells to select them, or click a cell and select its row or column.</p>
        <table>
          <tbody>
            <tr>
              <th>Fruit</th>
              <th>Color</th>
              <th>Season</th>
            </tr>
            <tr>
              <td>Apple</td>
              <td>Red</td>
              <td>Autumn</td>
            </tr>
            <tr>
              <td>Cherry</td>
              <td>Dark red</td>
              <td>Summer</td>
            </tr>
            <tr>
              <td>Pear</td>
              <td>Green</td>
              <td>Autumn</td>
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
