import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from '../Editor.js'

describe('warnOnDuplicatedProseMirrorModel', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
    vi.restoreAllMocks()
  })

  it('stays quiet when prosemirror-model is loaded once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [DocumentExtension, ParagraphExtension, TextExtension],
      content: '<p>hello</p>',
    })

    expect(warn).not.toHaveBeenCalled()
  })
})
