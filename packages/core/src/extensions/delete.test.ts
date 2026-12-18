import Bold from '@tiptap/extension-bold'
import { DocumentExtension, TextExtension } from '@tiptap/core'
import { describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from '../Editor.js'

const InlineDocument = DocumentExtension.extend({
  content: 'inline*',
})

describe('delete extension', () => {
  it('should not throw when removing a mark from inline content at position 0', () => {
    const onDelete = vi.fn()
    const editor = new Editor({
      extensions: [InlineDocument, TextExtension, Bold],
      content: 'hello world',
      onDelete,
      coreExtensionOptions: {
        delete: {
          async: false,
        },
      },
    })

    editor.commands.selectAll()
    editor.commands.setMark('bold')
    editor.commands.selectAll()

    expect(() => editor.commands.unsetMark('bold')).not.toThrow()
    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'text',
          text: 'hello world',
        },
      ],
    })
    expect(onDelete).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'mark',
        partial: false,
      }),
    )

    editor.destroy()
  })
})
