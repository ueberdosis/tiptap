import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import type { Node as PMNode, ResolvedPos } from '@tiptap/pm/model'
import { Selection, TextSelection } from '@tiptap/pm/state'
import { canJoin } from '@tiptap/pm/transform'

import type { ListKeymapOptions } from '../list-keymap.js'

function isEmptyParagraph(node: PMNode) {
  return node.type.name === 'paragraph' && node.content.size === 0 && !node.type.spec.isolating
}

function areListsCompatible(before: PMNode, after: PMNode) {
  return (
    before.type === after.type &&
    !before.type.spec.isolating &&
    (before.attrs.type || '1') === (after.attrs.type || '1')
  )
}

function getListGap($gap: ResolvedPos, listTypes: ListKeymapOptions['listTypes']) {
  const { nodeBefore: before, nodeAfter: paragraph, parent } = $gap
  const index = $gap.index()
  const after = parent.maybeChild(index + 1)

  if (!before || !after || !paragraph || !isEmptyParagraph(paragraph)) {
    return null
  }

  const isList = (node: PMNode) =>
    listTypes.some(
      ({ itemName, wrapperNames }) =>
        node.type.schema.nodes[itemName] && wrapperNames.includes(node.type.name),
    )

  if (!isList(before) || !isList(after) || !parent.canReplace(index, index + 1)) {
    return null
  }

  return { before, after, from: $gap.pos, to: $gap.pos + paragraph.nodeSize }
}

function findForwardGap($cursor: ResolvedPos, listTypes: ListKeymapOptions['listTypes']) {
  if ($cursor.parentOffset !== $cursor.parent.content.size) {
    return null
  }

  for (let depth = $cursor.depth; depth > 0; depth -= 1) {
    if ($cursor.node(depth).type.spec.isolating) {
      return null
    }

    const parentDepth = depth - 1
    if ($cursor.indexAfter(parentDepth) < $cursor.node(parentDepth).childCount) {
      return getListGap($cursor.doc.resolve($cursor.after(depth)), listTypes)
    }
  }

  return null
}

export function handleListGap(
  editor: Editor,
  listTypes: ListKeymapOptions['listTypes'],
  direction: -1 | 1,
) {
  const { selection, doc } = editor.state
  const { $from } = selection

  if (!(selection instanceof TextSelection) || !$from.depth || !selection.empty) {
    return false
  }

  const gapAtCursor = isEmptyParagraph($from.parent)
    ? getListGap(doc.resolve($from.before()), listTypes)
    : null
  const gap = gapAtCursor ?? (direction === 1 ? findForwardGap($from, listTypes) : null)

  if (!gap) {
    return false
  }

  const { before, after, from, to } = gap

  return editor.commands.command(({ commands, tr }) => {
    if (direction === -1 && commands.undoInputRule()) {
      return true
    }

    closeHistory(tr).delete(from, to)

    if (areListsCompatible(before, after) && canJoin(tr.doc, from)) {
      tr.join(from)
    }

    if (gapAtCursor) {
      const $boundary = tr.doc.resolve(tr.mapping.map(from))
      tr.setSelection(Selection.near($boundary, direction))
    }

    tr.scrollIntoView()

    return true
  })
}
