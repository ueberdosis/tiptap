import type { CommandProps } from '@tiptap/core'
import type { Command } from '@tiptap/pm/state'
import { EditorState, Selection } from '@tiptap/pm/state'

/**
 * Runs a prosemirror-tables command on a state made from the transaction's current
 * document and selection, then adds its steps to the transaction.
 *
 * Some of these commands map positions through the whole mapping of `state.tr`, which
 * assumes that transaction starts empty. In a chain, every command shares one transaction,
 * so the steps of earlier commands would move those positions a second time and break the
 * table. On a fresh state the command sees an empty transaction again.
 */
export function runOnCurrentState(command: Command) {
  return ({ tr, dispatch }: CommandProps): boolean => {
    const state = EditorState.create({ doc: tr.doc, selection: tr.selection })

    if (!dispatch) {
      return command(state)
    }

    return command(state, result => {
      result.steps.forEach(step => tr.step(step))

      if (result.selectionSet) {
        // The command's selection points into its own document, which equals `tr.doc`
        // only after the steps above, so recreate it there.
        tr.setSelection(Selection.fromJSON(tr.doc, result.selection.toJSON()))
      }
    })
  }
}
