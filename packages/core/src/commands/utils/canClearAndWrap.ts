import type { NodeType } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { EditorState } from '@tiptap/pm/state'

import { CommandManager } from '../../CommandManager.js'
import type { Editor } from '../../Editor.js'

/** Runs the clear and the wrap on a copy, because a failed wrap must not leave nodes cleared. */
export function canClearAndWrap(
  editor: Editor,
  tr: Transaction,
  listType: NodeType,
  attributes: Record<string, any>,
) {
  return new CommandManager({
    editor,
    state: EditorState.create({ doc: tr.doc, selection: tr.selection }),
  })
    .createChain()
    .clearNodes()
    .wrapInList(listType, attributes)
    .run()
}
