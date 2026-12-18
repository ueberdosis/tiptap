import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { isInTable, selectedRect } from '@tiptap/pm/tables'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

// The index of the cursor's column, or null outside a table.
const getCursorColumn = state => {
  if (!isInTable(state)) {
    return null
  }

  return selectedRect(state).left
}

const canSort = (editor, direction) => {
  const index = getCursorColumn(editor.state)

  return index !== null && editor.can().sortByColumn({ index, direction })
}

const sort = (editor, direction) => {
  const index = getCursorColumn(editor.state)

  if (index !== null) {
    editor.chain().focus().sortByColumn({ index, direction }).run()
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

      return {
        canSortAscending: canSort(ctx.editor, 'asc'),
        canSortDescending: canSort(ctx.editor, 'desc'),
      }
    },
  })

  if (!editor) {
    return null
  }

  return (
    <div className="control-group">
      <div className="button-group">
        <button onClick={() => sort(editor, 'asc')} disabled={!editorState.canSortAscending}>
          Sort A to Z
        </button>
        <button onClick={() => sort(editor, 'desc')} disabled={!editorState.canSortDescending}>
          Sort Z to A
        </button>
      </div>
    </div>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Click a cell in the column to sort by, then sort the rows. The header row stays at the top, and numbers sort by their value.</p>
        <table>
          <tbody>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Orders</th>
            </tr>
            <tr>
              <td>Maria</td>
              <td>Lisbon</td>
              <td>12</td>
            </tr>
            <tr>
              <td>Jonas</td>
              <td>Berlin</td>
              <td>3</td>
            </tr>
            <tr>
              <td>Aisha</td>
              <td>Nairobi</td>
              <td>27</td>
            </tr>
            <tr>
              <td>Tom</td>
              <td>Dublin</td>
              <td>8</td>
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
