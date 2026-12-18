import { ParagraphExtension } from '@tiptap/core'

/** A paragraph that can mark itself as the continuation of the paragraph before it. */
export const ContinuedParagraph = ParagraphExtension.extend({
  addAttributes() {
    return {
      continued: { default: false },
    }
  },
})
