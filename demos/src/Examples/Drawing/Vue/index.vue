<template>
  <editor-content :editor="editor" />
</template>

<script>
import { DocumentExtension, TextExtension } from '@tiptap/core'
import { Editor, EditorContent } from '@tiptap/vue'

import Paper from './Paper.js'

export default {
  components: {
    EditorContent,
  },

  data() {
    return {
      editor: null,
    }
  },

  mounted() {
    this.editor = new Editor({
      extensions: [
        DocumentExtension.extend({
          content: 'paper',
        }),
        TextExtension,
        Paper,
      ],
    })
  },

  beforeUnmount() {
    this.editor.destroy()
  },
}
</script>
