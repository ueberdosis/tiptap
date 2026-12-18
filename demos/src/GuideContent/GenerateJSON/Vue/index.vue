<template>
  <pre><code>{{ output }}</code></pre>
</template>

<script>
// Option 1: Browser + server-side
import Bold from '@tiptap/extension-bold'
// Option 2: Browser-only (lightweight)
// import { generateJSON } from '@tiptap/core'
import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { generateJSON } from '@tiptap/html'

const html = '<p>Example <strong>Text</strong></p>'

export default {
  computed: {
    output() {
      return generateJSON(html, [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Bold,
        // other extensions …
      ])
    },
  },
}
</script>
