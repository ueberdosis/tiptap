import { history } from '@tiptap/pm/history'
import type { EditorState, PluginKey, Transaction } from '@tiptap/pm/state'

export const historyKey = history().spec.key as PluginKey<unknown> & { key: string }

export function updateCapturedHistory(
  source: EditorState,
  target: EditorState,
  transaction?: Transaction,
): void {
  const plugin = historyKey.get(source)

  if (!plugin?.spec.state || plugin !== historyKey.get(target)) {
    return
  }

  // Keep undo and redo positions current without running other plugin state reducers.
  const previous = plugin.getState(source)
  const next = transaction
    ? plugin.spec.state.apply.call(plugin, transaction, previous, source, target)
    : previous

  Object.assign(target, { [historyKey.key]: next })
}
