import type { EditorState, Plugin, Transaction } from '@tiptap/pm/state'

export function updateCapturedInputRules(
  source: EditorState,
  target: EditorState,
  transaction?: Transaction,
  captured?: Transaction | null,
): void {
  for (const plugin of target.plugins) {
    if (!plugin.spec.isInputRules || !source.plugins.includes(plugin)) {
      continue
    }

    const invalidated = transaction?.docChanged || transaction?.selectionSet
    const record = transaction?.getMeta(plugin) || (invalidated ? null : plugin.getState(source))
    Object.assign(target, { [(plugin as Plugin & { key: string }).key]: record })

    if (invalidated && !record && captured?.getMeta(plugin)) {
      captured.setMeta(plugin, undefined)
    }
  }
}
