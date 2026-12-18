import { ParagraphExtension as BaseParagraph } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue'

import Component from './Component.vue'

export default BaseParagraph.extend({
  addNodeView() {
    return VueNodeViewRenderer(Component)
  },
})
