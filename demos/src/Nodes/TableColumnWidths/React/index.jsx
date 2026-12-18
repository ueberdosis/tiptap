import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

const findCellColwidth = editor => {
  const { $from } = editor.state.selection

  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)

    if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
      return `colwidth: ${JSON.stringify(node.attrs.colwidth)}`
    }
  }

  return 'Put the cursor in a cell'
}

const ColwidthOutput = ({ editor }) => {
  const colwidth = useEditorState({
    editor,
    // The editor does not exist yet on the first render.
    selector: ctx => (ctx.editor ? findCellColwidth(ctx.editor) : ''),
  })

  return <div className="output-group">{colwidth}</div>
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
        <p>Drag a column border to change one width.</p>
        <table>
          <tbody>
            <tr>
              <th colwidth="180">Room</th>
              <th colwidth="100">Seats</th>
              <th>Equipment</th>
            </tr>
            <tr>
              <td colwidth="180">Harbor</td>
              <td colwidth="100">12</td>
              <td>Screen, whiteboard, video call kit</td>
            </tr>
            <tr>
              <td colwidth="180">Garden</td>
              <td colwidth="100">6</td>
              <td>Whiteboard</td>
            </tr>
          </tbody>
        </table>
      `,
  })

  if (!editor) {
    return null
  }

  return (
    <>
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
      <ColwidthOutput editor={editor} />
    </>
  )
}
