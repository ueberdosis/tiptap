import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, EditorView, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

const AUTO = { rule: 'auto' }
const AT_LEAST_60 = { rule: 'atLeast', value: 60 }
const EXACT_40 = { rule: 'exact', value: 40 }

const findRowHeight = editor => {
  const { $from } = editor.state.selection

  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)

    if (node.type.name === 'tableRow') {
      return `rowHeight: ${JSON.stringify(node.attrs.rowHeight)}`
    }
  }

  return 'Put the cursor in a row'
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
        canSetHeight: ctx.editor.can().updateAttributes('tableRow', { rowHeight: AUTO }),
        rowHeight: findRowHeight(ctx.editor),
      }
    },
  })

  const setHeight = rowHeight =>
    editor.chain().focus().updateAttributes('tableRow', { rowHeight }).run()

  return (
    <>
      <div className="control-group">
        <div className="button-group">
          <button onClick={() => setHeight(AUTO)} disabled={!editorState.canSetHeight}>
            Auto
          </button>
          <button onClick={() => setHeight(AT_LEAST_60)} disabled={!editorState.canSetHeight}>
            At least 60
          </button>
          <button onClick={() => setHeight(EXACT_40)} disabled={!editorState.canSetHeight}>
            Exact 40
          </button>
        </div>
      </div>
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
      <div className="output-group">{editorState.rowHeight}</div>
    </>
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
        table: { rowResizable: true },
        tableCell: { clipToRowHeight: true },
        tableHeader: { clipToRowHeight: true },
      }),
    ],
    content: `
        <p>Click a row and give it a height with the buttons. Drag the bottom border of a row to resize it, and double-click the border to remove the height.</p>
        <table>
          <tbody>
            <tr>
              <th>Time</th>
              <th>Session</th>
              <th>Notes</th>
            </tr>
            <tr style="height: 60px">
              <td>9:00</td>
              <td>Welcome</td>
              <td>At least 60 px: the row grows when the text needs more room.</td>
            </tr>
            <tr data-tt-height-rule="exact" style="height: 40px">
              <td>10:00</td>
              <td>Workshop</td>
              <td>Exact 40 px: this text is cut off. Bring a laptop. Every table has a power strip, and the slides are sent by email after the session.</td>
            </tr>
            <tr data-tt-height-rule="auto" style="height: auto">
              <td>12:00</td>
              <td>Lunch</td>
              <td>Auto: the row is as tall as its text. In the garden if the weather is good, otherwise in the hall next to the reception.</td>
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
