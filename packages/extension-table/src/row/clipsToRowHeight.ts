import type { Editor } from '@tiptap/core'

/**
 * Whether the editor's table cells clip their content to the row height: whether a cell or
 * header type has the `clipToRowHeight` option on. The option is on the cell types, but the
 * row decides what they clip to.
 *
 * @param editor - The editor, or `undefined` when there is none, such as in `generateHTML`.
 */
export function clipsToRowHeight(editor: Editor | undefined): boolean {
  if (!editor) {
    return false
  }

  const { schema, extensionManager } = editor

  return extensionManager.extensions.some(extension => {
    const role = schema.nodes[extension.name]?.spec.tableRole

    return (role === 'cell' || role === 'header_cell') && extension.options.clipToRowHeight
  })
}
