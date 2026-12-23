import { cleanup, render } from '@testing-library/react'
import type { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import React from 'react'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { useEditor } from '../../src/useEditor.js'
import { type EditorStateSnapshot, useEditorState } from '../../src/useEditorState.js'

afterEach(cleanup)

const selectText = (ctx: EditorStateSnapshot<Editor | null>) => ctx.editor?.getText() ?? 'no editor'

const EditorText = ({
  build,
  immediatelyRender,
}: {
  build: number
  immediatelyRender: boolean
}) => {
  const editor = useEditor(
    {
      immediatelyRender,
      extensions: [Document, Paragraph, Text],
      content: `<p>Build ${build}</p>`,
    },
    [build],
  )
  const text = useEditorState({ editor, selector: selectText })

  return React.createElement('div', { 'data-testid': 'text' }, text)
}

describe('useEditorState with useEditor', () => {
  it('selects from the editor that useEditor creates after the first render', () => {
    const { getByTestId } = render(
      React.createElement(EditorText, { build: 1, immediatelyRender: false }),
    )

    expect(getByTestId('text').textContent).toBe('Build 1')
  })

  it('selects from the new editor when the useEditor deps change', () => {
    const { getByTestId, rerender } = render(
      React.createElement(EditorText, { build: 1, immediatelyRender: true }),
    )

    rerender(React.createElement(EditorText, { build: 2, immediatelyRender: true }))

    expect(getByTestId('text').textContent).toBe('Build 2')
  })
})
