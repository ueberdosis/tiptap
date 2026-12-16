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
        canDistributeColumns: ctx.editor.can().distributeColumns(),
        canFitTableToContainer: ctx.editor.can().fitTableToContainer(),
        canFitTableToContents: ctx.editor.can().fitTableToContents(),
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
          onClick={() => editor.chain().focus().distributeColumns().run()}
          disabled={!editorState.canDistributeColumns}
        >
          Distribute columns
        </button>
        <button
          onClick={() => editor.chain().focus().fitTableToContainer().run()}
          disabled={!editorState.canFitTableToContainer}
        >
          Fit table to container
        </button>
        <button
          onClick={() => editor.chain().focus().fitTableToContents().run()}
          disabled={!editorState.canFitTableToContents}
        >
          Fit table to contents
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
        <p>Click a cell, then try the buttons. Resize the window to see the table follow its container. Fitted to its contents, it keeps a fixed width if it has enough room. Drag a column border to change a width.</p>
        <table style="width: 80%">
          <tbody>
            <tr>
              <th colwidth="80">Room</th>
              <th colwidth="240">Seats</th>
              <th colwidth="80">Equipment</th>
            </tr>
            <tr>
              <td colwidth="80">Harbor</td>
              <td colwidth="240">12</td>
              <td colwidth="80">Screen, whiteboard, video call kit, standing desks and a coffee machine</td>
            </tr>
            <tr>
              <td colwidth="80">Garden</td>
              <td colwidth="240">6</td>
              <td colwidth="80">Whiteboard</td>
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
