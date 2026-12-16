import { Mark, type ResolvedPos } from '@tiptap/core/pm/model'
import type { Transaction } from '@tiptap/core/pm/state'
import { ReplaceStep, type Transform } from '@tiptap/core/pm/transform'
import type { UniqueIDOptions } from '../unique-id.js'

function findPasteStart(paste: Transaction | undefined) {
  const step = paste?.steps[0]
  if (!paste?.getMeta('paste') || paste.steps.length !== 1 || !(step instanceof ReplaceStep)) {
    return undefined
  }

  const before = paste.before.resolve(step.to)
  if (
    !before.parent.isTextblock ||
    before.parentOffset !== 0 ||
    !before.parent.content.size ||
    (step.from === step.to ? step.slice.openStart === 0 : step.from !== before.before())
  ) {
    return undefined
  }
  return before
}

function findRetainedTextblock(before: ResolvedPos, { mapping, doc }: Transform) {
  const start = mapping.mapResult(before.pos, 1)
  const end = mapping.mapResult(before.end(), -1)
  if (start.deleted || end.deleted) {
    return undefined
  }

  const after = doc.resolve(start.pos)
  if (after.depth !== before.depth || after.end() !== end.pos) {
    return undefined
  }

  if (
    after.parent.type !== before.parent.type ||
    !Mark.sameSet(after.parent.marks, before.parent.marks) ||
    !after.parent.content.cut(after.parentOffset).eq(before.parent.content)
  ) {
    return undefined
  }
  return after
}

function findPrependedTextblock(paste: Transaction | undefined, transform: Transform) {
  const before = findPasteStart(paste)
  if (!before) {
    return undefined
  }

  const { mapping, doc } = transform
  const after = findRetainedTextblock(before, transform)
  if (
    !after ||
    !after.node(-1).sameMarkup(before.node(-1)) ||
    after.start(-1) !== mapping.map(before.start(-1), -1)
  ) {
    return undefined
  }

  const first = doc.resolve(mapping.map(before.before(), -1))
  if (!first.nodeAfter || first.parent !== after.node(-1) || first.index() >= after.index(-1)) {
    return undefined
  }

  return {
    original: before.parent,
    prependedFrom: first.pos,
    retained: { node: after.parent, pos: after.before() },
  }
}

export function updatePrependedTextblockIds(
  tr: Transaction,
  paste: Transaction | undefined,
  transform: Transform,
  types: string[],
  { attributeName, generateID }: Pick<UniqueIDOptions, 'attributeName' | 'generateID'>,
) {
  const prepend = findPrependedTextblock(paste, transform)
  if (!prepend || !types.includes(prepend.original.type.name)) {
    return
  }

  const { original, prependedFrom, retained } = prepend
  const originalId = original.attrs[attributeName]
  if (originalId == null) {
    return
  }

  tr.doc.nodesBetween(prependedFrom, retained.pos, (node, pos) => {
    if (
      pos >= prependedFrom &&
      types.includes(node.type.name) &&
      node.attrs[attributeName] === originalId
    ) {
      tr.setNodeAttribute(pos, attributeName, generateID({ node, pos }))
    }
  })
  if (retained.node.attrs[attributeName] !== originalId) {
    tr.setNodeAttribute(retained.pos, attributeName, originalId)
  }
}
