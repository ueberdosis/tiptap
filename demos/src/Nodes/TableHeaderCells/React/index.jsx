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
        canToggleHeaderRow: ctx.editor.can().toggleHeaderRow(),
        canToggleHeaderColumn: ctx.editor.can().toggleHeaderColumn(),
        canToggleHeaderCell: ctx.editor.can().toggleHeaderCell(),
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
          onClick={() => editor.chain().focus().toggleHeaderCell().run()}
          disabled={!editorState.canToggleHeaderCell}
        >
          Toggle header cell
        </button>
      </div>
    </div>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Click a cell, then turn the first row, the first column or only that cell into header cells. Click the same button again to turn them back into normal cells.</p>
        <table>
          <tbody>
            <tr>
              <td>Plan</td>
              <td>Seats</td>
              <td>Price per month</td>
            </tr>
            <tr>
              <td>Starter</td>
              <td>1</td>
              <td>€0</td>
            </tr>
            <tr>
              <td>Team</td>
              <td>10</td>
              <td>€49</td>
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
