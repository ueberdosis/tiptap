import Bold from '@tiptap/extension-bold'
// Option 2: Browser-only (lightweight)
// import { generateJSON } from '@tiptap/core'
import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
// Option 1: Browser + server-side
import { generateJSON } from '@tiptap/html'
import React, { useMemo } from 'react'

const html = '<p>Example <strong>Text</strong></p>'

export default () => {
  const output = useMemo(() => {
    return generateJSON(html, [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Bold,
      // other extensions …
    ])
  }, [])

  return (
    <pre>
      <code>{JSON.stringify(output, null, 2)}</code>
    </pre>
  )
}
