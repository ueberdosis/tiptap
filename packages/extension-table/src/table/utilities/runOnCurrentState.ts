import type { CommandProps } from '@tiptap/core'
import type { Command, Selection } from '@tiptap/core/pm/state'
import { EditorState } from '@tiptap/core/pm/state'
import { fixTablesKey } from '@tiptap/core/pm/tables'

/**
 * Runs a prosemirror-tables command on a state made from the transaction's current
 * document and selection, then adds its steps to the transaction.
 *
 * Some of these commands map positions through the whole mapping of `state.tr`, which
 * assumes that transaction starts empty. In a chain, every command shares one transaction,
 * so the steps of earlier commands would move those positions a second time and break the
 * table. On a fresh state the command sees an empty transaction again.
 *
 * With `selection`, the state gets that selection instead, for commands that find their
 * table through the selection. It must point into `tr.doc`.
 */
export function runOnCurrentState(command: Command, selection?: Selection) {
  return ({ tr, dispatch }: CommandProps): boolean => {
    const state = EditorState.create({ doc: tr.doc, selection: selection ?? tr.selection })

    if (!dispatch) {
      return command(state)
    }

    return command(state, result => {
      result.steps.forEach(step => tr.step(step))

      if (result.selectionSet) {
        // The command's selection points into its own document, which equals `tr.doc`
        // only after the steps above, so recreate it there.
        tr.setSelection(result.selection.getBookmark().resolve(tr.doc))
      }

      // Meta does not travel with the steps. This is the one key these commands set, and
      // plugins read it to tell a table repair from a user edit.
      const fixTablesMeta = result.getMeta(fixTablesKey)

      if (fixTablesMeta) {
        tr.setMeta(fixTablesKey, fixTablesMeta)
      }
    })
  }
}
