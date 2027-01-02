import { Extension } from '@tiptap/core'

import { createMarkdownClipboardPlugin } from './markdownClipboardPlugin.js'

type MarkdownClipboardOptions = {
  getOptions: Parameters<typeof createMarkdownClipboardPlugin>[1]
}

/**
 * Hosts the markdown clipboard plugin of the Markdown extension.
 * The priority is above the Link extension so a paste converted from markdown is
 * inserted as parsed, before Link can relink the selection.
 */
export const MarkdownClipboard = Extension.create<MarkdownClipboardOptions>({
  name: 'markdownClipboard',

  priority: 1001,

  addProseMirrorPlugins() {
    return [createMarkdownClipboardPlugin(this.editor, this.options.getOptions)]
  },
})
