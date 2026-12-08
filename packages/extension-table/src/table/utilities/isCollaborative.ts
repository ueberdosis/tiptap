import type { EditorState } from '@tiptap/pm/state'

// The key of the sync plugin of y-prosemirror and @tiptap/y-tiptap. Core reads it as well.
const Y_SYNC_PLUGIN_KEY = 'y-sync$'

/**
 * Whether the editor syncs its document with a Yjs shared document, through the Collaboration
 * extension or any other setup of the y-sync plugin. Reads the plugin's key, so the table
 * extension does not depend on a collaboration package.
 */
export function isCollaborative(state: EditorState): boolean {
  return state.plugins.some(
    plugin => (plugin as unknown as { key: string }).key === Y_SYNC_PLUGIN_KEY,
  )
}
