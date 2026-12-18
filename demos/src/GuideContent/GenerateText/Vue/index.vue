<template>
  <pre><code>{{ output }}</code></pre>
</template>

<script>
import { generateText, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import HardBreak from '@tiptap/extension-hard-break'

const json = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'This is a paragraph.',
        },
      ],
    },
    {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'Here is another paragraph …',
        },
        {
          type: 'hardBreak',
        },
        {
          type: 'text',
          text: '… with an hard break.',
        },
      ],
    },
  ],
}

export default {
  computed: {
    output() {
      return generateText(
        json,
        [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          HardBreak,
          // other extensions …
        ],
        {
          // define a custom block separator if you want to
          blockSeparator: '\n\n',
        },
      )
    },
  },
}
</script>
