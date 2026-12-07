import './styles.scss'

import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details'
import UniqueID from '@tiptap/extension-unique-id'
import { Placeholder } from '@tiptap/extensions'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React from 'react'

export default () => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Details.configure({
        persist: true,
        HTMLAttributes: {
          class: 'details',
        },
      }),
      DetailsSummary,
      DetailsContent,
      UniqueID.configure({ types: ['details'] }),
      Placeholder.configure({
        includeChildren: true,
        placeholder: ({ node }) => {
          if (node.type.name === 'detailsSummary') {
            return 'Summary'
          }

          return null
        },
      }),
    ],
    content: `
      <p>Look at these details</p>
      <details data-id="details-1">
        <summary>This is a summary</summary>
        <p>Surprise!</p>
      </details>
      <p>Nested details are also supported</p>
      <details open>
        <summary>This is another summary</summary>
        <p>And there is even more.</p>
        <details>
          <summary>We need to go deeper</summary>
          <p>Booya!</p>
        </details>
      </details>
    `,
  })

  const { canSetDetails, canUnsetDetails, html } = useEditorState({
    editor,
    selector: ctx => ({
      canSetDetails: ctx.editor.can().setDetails() ?? false,
      canUnsetDetails: ctx.editor.can().unsetDetails() ?? false,
      html: ctx.editor.getHTML(),
    }),
  })

  if (!editor) {
    return null
  }

  return (
    <>
      <div className="control-group">
        <div className="button-group">
          <button
            onClick={() => editor.chain().focus().setDetails().run()}
            disabled={!canSetDetails}
          >
            Set details
          </button>
          <button
            onClick={() => editor.chain().focus().unsetDetails().run()}
            disabled={!canUnsetDetails}
          >
            Unset details
          </button>
          <button
            onClick={() =>
              editor
                .chain()
                .focus()
                .command(({ tr }) => {
                  tr.setNodeAttribute(23, 'open', true)
                  return true
                })
                .run()
            }
          >
            Force open first details
          </button>
        </div>
      </div>
      <EditorContent editor={editor} />
      <div className="output-group">
        <p>HTML</p>
        <pre>
          <code>{html}</code>
        </pre>
      </div>
    </>
  )
}
