/** @jsxImportSource @tiptap/core */
import { mergeAttributes, ParagraphExtension as BaseParagraph } from '@tiptap/core'

export const Paragraph = BaseParagraph.extend({
  renderHTML({ HTMLAttributes }) {
    return (
      <p {...mergeAttributes(HTMLAttributes, { style: 'color: red' })}>
        <slot />
      </p>
    )
  },
})
