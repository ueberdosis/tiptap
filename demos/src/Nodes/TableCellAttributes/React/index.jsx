import './styles.scss'

import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

const CustomTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      noBorder: {
        default: false,
        parseHTML: element => element.hasAttribute('data-no-border'),
        renderHTML: attributes => (attributes.noBorder ? { 'data-no-border': 'true' } : {}),
      },
    }
  },
})

const backgroundColor = {
  default: null,
  parseHTML: element => element.getAttribute('data-background-color'),
  renderHTML: attributes => {
    if (!attributes.backgroundColor) {
      return {}
    }

    return {
      'data-background-color': attributes.backgroundColor,
      style: `background-color: ${attributes.backgroundColor}`,
    }
  },
}

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor,
    }
  },
})

const CustomTableHeader = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor,
    }
  },
})

const MenuBar = ({ editor }) => {
  const editorState = useEditorState({
    editor,
    selector: ctx => ({
      canAlignLeft: ctx.editor.can().setCellAttribute('align', 'left'),
      canAlignCenter: ctx.editor.can().setCellAttribute('align', 'center'),
      canAlignRight: ctx.editor.can().setCellAttribute('align', 'right'),
      canSetBackground: ctx.editor.can().setCellAttribute('backgroundColor', '#fef3c7'),
      canRemoveBackground: ctx.editor.can().setCellAttribute('backgroundColor', null),
    }),
  })

  if (!editor) {
    return null
  }

  return (
    <div className="control-group">
      <div className="button-group">
        <button
          onClick={() => editor.chain().focus().setCellAttribute('align', 'left').run()}
          disabled={!editorState.canAlignLeft}
        >
          Align left
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('align', 'center').run()}
          disabled={!editorState.canAlignCenter}
        >
          Align center
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('align', 'right').run()}
          disabled={!editorState.canAlignRight}
        >
          Align right
        </button>
        <button
          onClick={() =>
            editor.chain().focus().setCellAttribute('backgroundColor', '#fef3c7').run()
          }
          disabled={!editorState.canSetBackground}
        >
          Yellow background
        </button>
        <button
          onClick={() => editor.chain().focus().setCellAttribute('backgroundColor', null).run()}
          disabled={!editorState.canRemoveBackground}
        >
          Remove background
        </button>
        <button
          onClick={() => editor.chain().focus().updateAttributes('table', { noBorder: true }).run()}
        >
          Hide borders
        </button>
        <button
          onClick={() =>
            editor.chain().focus().updateAttributes('table', { noBorder: false }).run()
          }
        >
          Show borders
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
        table: false,
        tableCell: false,
        tableHeader: false,
      }),
      CustomTable,
      CustomTableCell,
      CustomTableHeader,
    ],
    content: `
        <table>
          <tbody>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
            <tr>
              <td>Notebook</td>
              <td>2</td>
              <td>€4.50</td>
            </tr>
            <tr>
              <td>Pens, pack of 10</td>
              <td>1</td>
              <td>€3.20</td>
            </tr>
            <tr>
              <td>Sticky notes</td>
              <td>5</td>
              <td>€1.80</td>
            </tr>
          </tbody>
        </table>
      `,
  })

  return (
    <>
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </>
  )
}
