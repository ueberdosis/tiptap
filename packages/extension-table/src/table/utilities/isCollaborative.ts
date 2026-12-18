import type { EditorState } from '@tiptap/core/pm/state'

// The key of the sync plugin of y-prosemirror and @tiptap/y-tiptap. ProseMirror adds a number,
// such as `y-sync$1`, when both packages create the key with one `prosemirror-state`.
const Y_SYNC_PLUGIN_KEY = /^y-sync\$\d*$/

/**
 * Whether the editor syncs its document with a Yjs shared document, through the Collaboration
 * extension or any other setup of the y-sync plugin. Reads the plugin's key, so the table
 * extension does not depend on a collaboration package.
 */
export function isCollaborative(state: EditorState): boolean {
  return state.plugins.some(plugin =>
    Y_SYNC_PLUGIN_KEY.test((plugin as unknown as { key: string }).key),
  )
}
