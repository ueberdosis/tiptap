import type { Editor } from '@tiptap/core'
import { isAtStartOfNode, isNodeActive } from '@tiptap/core'
import { joinTextblockBackward } from '@tiptap/pm/commands'
import type { Node as PMNode, ResolvedPos } from '@tiptap/pm/model'
import { TextSelection } from '@tiptap/pm/state'

import { hasListBefore } from './hasListBefore.js'

const canMoveBlockIntoListItem = ($anchor: ResolvedPos, listItem: PMNode) => {
  if (!$anchor.parent.isTextblock) {
    return false
  }

  const parentDepth = $anchor.depth - 1
  const currentIndex = $anchor.index(parentDepth)
  const canRemoveCurrentNode = $anchor.node(parentDepth).canReplace(currentIndex, currentIndex + 1)

  if (!canRemoveCurrentNode) {
    return false
  }

  return listItem.canReplaceWith(
    listItem.childCount,
    listItem.childCount,
    $anchor.parent.type,
    $anchor.parent.marks,
  )
}

export const handleBackspace = (editor: Editor, name: string, parentListTypes: string[]) => {
  // this is required to still handle the undo handling
  if (editor.commands.undoInputRule()) {
    return true
  }

  // if the selection is not collapsed
  // we can rely on the default backspace behavior
  if (editor.state.selection.from !== editor.state.selection.to) {
    return false
  }

  // if the current item is NOT inside a list item &
  // the previous item is a list (orderedList or bulletList)
  // move the cursor into the list and delete the current item
  if (!isNodeActive(editor.state, name) && hasListBefore(editor.state, name, parentListTypes)) {
    const { $anchor } = editor.state.selection

    const $listPos = editor.state.doc.resolve($anchor.before() - 1)

    const listDescendants: Array<{ node: PMNode; pos: number }> = []

    $listPos.node().descendants((node, pos) => {
      if (node.type.name === name) {
        listDescendants.push({ node, pos })
      }
    })

    const lastItem = listDescendants.at(-1)

    if (!lastItem) {
      return false
    }

    const $lastItemPos = editor.state.doc.resolve($listPos.start() + lastItem.pos + 1)

    if (!canMoveBlockIntoListItem($anchor, $lastItemPos.parent)) {
      // Join textblocks directly when the last item cannot accept another block
      return editor.commands.command(({ state, dispatch }) =>
        joinTextblockBackward(state, dispatch),
      )
    }

    return editor
      .chain()
      .command(({ tr }) => {
        const target = $lastItemPos.end()

        tr.delete($anchor.before(), $anchor.after()).insert(target, $anchor.parent)
        tr.setSelection(TextSelection.create(tr.doc, target + 1))

        return true
      })
      .command(({ state, dispatch }) => {
        joinTextblockBackward(state, dispatch)

        return true
      })
      .run()
  }

  // if the cursor is not inside the current node type
  // do nothing and proceed
  if (!isNodeActive(editor.state, name)) {
    return false
  }

  // if the cursor is not at the start of a node
  // do nothing and proceed
  if (!isAtStartOfNode(editor.state)) {
    return false
  }

  // only intercept at the start of the list item's first child
  const { $from } = editor.state.selection
  const itemDepth = $from.depth - 1
  if ($from.node(itemDepth).type !== editor.schema.nodes[name] || $from.index(itemDepth) !== 0) {
    return false
  }

  return editor.chain().liftListItem(name).run()
}
