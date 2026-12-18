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
        canMergeCells: ctx.editor.can().mergeCells(),
        canSplitCell: ctx.editor.can().splitCell(),
        canMergeOrSplit: ctx.editor.can().mergeOrSplit(),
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
          onClick={() => editor.chain().focus().mergeOrSplit().run()}
          disabled={!editorState.canMergeOrSplit}
        >
          Merge or split
        </button>
      </div>
    </div>
  )
}

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
    content: `
        <p>Drag across two or more cells to select them, then merge them. Click the Workshop cell, which spans two columns, and split it.</p>
        <table>
          <tbody>
            <tr>
              <th>Day</th>
              <th>Morning</th>
              <th>Afternoon</th>
            </tr>
            <tr>
              <td>Monday</td>
              <td>Team standup</td>
              <td>Design review</td>
            </tr>
            <tr>
              <td>Tuesday</td>
              <td colspan="2">Workshop</td>
            </tr>
            <tr>
              <td>Wednesday</td>
              <td>Customer calls</td>
              <td>Sprint planning</td>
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
