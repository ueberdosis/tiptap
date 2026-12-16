import './styles.scss'

import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details'
import { Placeholder } from '@tiptap/extensions'
import { EditorView, EditorContent, useEditor, useEditorState } from '@tiptap/react'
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
      <details>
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

  const { canSetDetails, canUnsetDetails } = useEditorState({
    editor,
    selector: ctx => ({
      canSetDetails: ctx.editor.can().setDetails() ?? false,
      canUnsetDetails: ctx.editor.can().unsetDetails() ?? false,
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
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
    </>
  )
}
