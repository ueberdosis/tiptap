import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import React from 'react'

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
        <table>
          <tbody>
            <tr>
              <th colwidth="220">Task</th>
              <th colwidth="140">Owner</th>
              <th colspan="2">Dates</th>
            </tr>
            <tr>
              <td colwidth="220">Write the brief</td>
              <td colwidth="140">Maria</td>
              <td>Mar 3</td>
              <td>Mar 7</td>
            </tr>
            <tr>
              <td colwidth="220">Review the designs</td>
              <td colwidth="140">Jonas</td>
              <td>Mar 10</td>
              <td>Mar 12</td>
            </tr>
            <tr>
              <td colwidth="220">Build the prototype</td>
              <td colwidth="140">Aisha</td>
              <td>Mar 13</td>
              <td>Mar 28</td>
            </tr>
            <tr>
              <td colwidth="220">Test with users</td>
              <td colwidth="140">Tom</td>
              <td>Mar 31</td>
              <td>Apr 4</td>
            </tr>
          </tbody>
        </table>
      `,
  })

  if (!editor) {
    return null
  }

  return <EditorContent editor={editor} />
}
