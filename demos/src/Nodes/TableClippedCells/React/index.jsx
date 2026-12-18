import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, EditorView, useEditor } from '@tiptap/react'
import React from 'react'

export default () => {
  const editor = useEditor({
    extensions: [
      Document,
      Paragraph,
      Text,
      Gapcursor,
      TableKit.configure({
        tableCell: { clipToRowHeight: true },
        tableHeader: { clipToRowHeight: true },
      }),
    ],
    content: `
        <p>Rows with an exact height cut off the text that does not fit, and the cell gets a purple line and a "more" label. Type into a cell or delete text, and the mark comes and goes.</p>
        <table>
          <tbody>
            <tr>
              <th>Session</th>
              <th>Notes</th>
            </tr>
            <tr data-tt-height-rule="exact" style="height: 40px">
              <td>Workshop</td>
              <td>Exact 40 px: this text is cut off. Bring a laptop. Every table has a power strip, and the slides are sent by email after the session.</td>
            </tr>
            <tr data-tt-height-rule="exact" style="height: 40px">
              <td>Lunch</td>
              <td>Exact 40 px: this text fits.</td>
            </tr>
          </tbody>
        </table>
      `,
  })

  return (
    <EditorView editor={editor}>
      <EditorContent />
    </EditorView>
  )
}
