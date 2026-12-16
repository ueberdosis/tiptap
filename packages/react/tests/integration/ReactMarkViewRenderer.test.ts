import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { Mark, type MarkViewProps } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import React from 'react'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { EditorContent } from '../../src/EditorContent.js'
import { EditorView } from '../../src/EditorView.js'
import { MarkViewContent, ReactMarkViewRenderer } from '../../src/ReactMarkViewRenderer.js'
import { useEditor } from '../../src/useEditor.js'

const h = React.createElement

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

describe('ReactMarkViewRenderer', () => {
  it('renders MarkViewContent and updates mark attributes', async () => {
    function HighlightMarkComponent({ mark, updateAttributes }: MarkViewProps) {
      return h(
        'span',
        { 'data-testid': 'mark-view', 'data-color': mark.attrs.color },
        h(MarkViewContent),
        h(
          'button',
          {
            type: 'button',
            'data-testid': 'change-color',
            onClick: () => updateAttributes({ color: 'blue' }),
          },
          'Blue',
        ),
      )
    }

    const HighlightMark = Mark.create({
      name: 'customHighlight',
      addAttributes() {
        return {
          color: { default: 'yellow' },
        }
      },
      parseHTML: () => [{ tag: 'mark[data-highlight]' }],
      renderHTML: ({ HTMLAttributes }) => ['mark', { ...HTMLAttributes, 'data-highlight': '' }, 0],
      addMarkView() {
        return ReactMarkViewRenderer(HighlightMarkComponent, {
          className: 'custom-mark-wrapper',
        })
      },
    })

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, HighlightMark],
        content: '<p><mark data-highlight color="yellow">Highlighted</mark></p>',
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { getByTestId, container } = render(h(App))
    await act(async () => {})

    const markView = getByTestId('mark-view')
    expect(markView.getAttribute('data-color')).toBe('yellow')
    expect(markView.textContent).toContain('Highlighted')
    expect(container.querySelector('.mark-customHighlight.custom-mark-wrapper')).not.toBeNull()

    fireEvent.click(getByTestId('change-color'))

    expect(getByTestId('mark-view').getAttribute('data-color')).toBe('blue')
  })
})
