import type { Transaction } from 'prosemirror-state'
import { Mark, type Node, type ResolvedPos } from 'prosemirror-model'
import { Mapping, ReplaceStep } from 'prosemirror-transform'
import * as Y from 'yjs'
import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import { marksToAttributes } from '../conversion/marksToAttributes.js'
import { isOmittedNodeAttribute } from '../conversion/isOmittedNodeAttribute.js'
import { normalizePNodeContent } from '../conversion/normalizePNodeContent.js'
import { equalAttributeValue } from './equalAttributeValue.js'
import { equalYTypePNode } from './equalYTypePNode.js'
import { insertPChildren } from './insertPChildren.js'

const findAddedChildren = (before: Node, after: Node, beforeIndex: number, afterIndex: number) => {
  if (!before.sameMarkup(after) || after.childCount < before.childCount) {
    return undefined
  }

  const previous = before.content.content
  const current = after.content.content
  const original = new Set(previous)
  const additions: { index: number; node: Node }[] = []
  let index = 0
  for (const [newIndex, node] of current.entries()) {
    const retained = newIndex === afterIndex
    if (retained || node === previous[index]) {
      if (retained !== (index === beforeIndex)) {
        return undefined
      }
      index += 1
    } else if (original.has(node)) {
      return undefined
    } else {
      additions.push({ index: newIndex, node })
    }
  }
  return index === previous.length ? additions : undefined
}

const findStepTextblockStart = (transaction: Transaction, index: number) => {
  const step = transaction.steps[index]
  if (!(step instanceof ReplaceStep)) {
    return undefined
  }

  const before = transaction.docs[index].resolve(step.to)
  if (
    !before.parent.isTextblock ||
    before.parentOffset !== 0 ||
    (step.from === step.to ? step.slice.openStart === 0 : step.from !== before.before())
  ) {
    return undefined
  }
  return before
}

const findTextblockStart = (
  transaction: Transaction,
  originalDocument: Node,
  mapping: Mapping,
  stepsBefore: number,
) => {
  for (let index = 0; index < transaction.steps.length; index += 1) {
    const before = findStepTextblockStart(transaction, index)
    if (!before?.parent.content.size) {
      continue
    }
    const stepIndex = stepsBefore + index
    if (stepIndex === 0) {
      return before
    }
    const position = mapping
      .invert()
      .slice(mapping.maps.length - stepIndex)
      .mapResult(before.pos, 1)
    if (position.deleted) {
      continue
    }
    const original = originalDocument.resolve(position.pos)
    if (original.parentOffset === 0 && original.parent.eq(before.parent)) {
      return original
    }
  }
  return undefined
}

const findBatchTextblockStart = (transactions: readonly Transaction[], mapping: Mapping) => {
  const originalDocument = transactions[0]?.before
  if (!originalDocument) {
    return undefined
  }

  let stepsBefore = 0
  for (const transaction of transactions) {
    const before = findTextblockStart(transaction, originalDocument, mapping, stepsBefore)
    if (before) {
      return before
    }
    stepsBefore += transaction.steps.length
  }
  return undefined
}

const findRetainedTextblock = (document: Node, transactions: readonly Transaction[]) => {
  const mapping = new Mapping()
  transactions.forEach(change => mapping.appendMapping(change.mapping))
  const before = findBatchTextblockStart(transactions, mapping)
  if (!before) {
    return undefined
  }
  const startResult = mapping.mapResult(before.pos, 1)
  const endResult = mapping.mapResult(before.end(), -1)
  if (startResult.deleted || endResult.deleted) {
    return undefined
  }
  const after = document.resolve(startResult.pos)
  if (
    after.depth !== before.depth ||
    after.parent.type !== before.parent.type ||
    !Mark.sameSet(after.parent.marks, before.parent.marks) ||
    after.end() !== endResult.pos ||
    !after.parent.content.cut(after.parentOffset).eq(before.parent.content)
  ) {
    return undefined
  }

  return { before, after }
}

const planInsertions = (
  root: Y.XmlFragment,
  before: ResolvedPos,
  after: ResolvedPos,
  meta: BindingMetadata,
) => {
  let parent = root
  let original: Y.XmlElement | undefined
  const plans = []
  for (let depth = 0; depth < before.depth; depth += 1) {
    const previous = before.node(depth)
    const children = parent.toArray()
    if (
      children.length !== previous.childCount ||
      children.some((child, index) => meta.mapping.get(child) !== previous.child(index))
    ) {
      return undefined
    }

    const oldIndex = before.index(depth)
    const newIndex = after.index(depth)
    const next = after.node(depth)
    const additions = findAddedChildren(previous, next, oldIndex, newIndex)
    const child = children[oldIndex]
    if (!additions || !(child instanceof Y.XmlElement)) {
      return undefined
    }
    plans.push({ parent, next, additions })
    parent = child
    original = child
  }
  return { original, plans }
}

const updateRetainedAttributes = (element: Y.XmlElement, before: Node, after: Node) => {
  const keys = new Set([...Object.keys(before.attrs), ...Object.keys(after.attrs)])
  for (const key of keys) {
    const value = after.attrs[key]
    if (key === 'ychange' || equalAttributeValue(before.attrs[key], value)) {
      continue
    }

    if (value === undefined || isOmittedNodeAttribute(after.type, key, value)) {
      element.removeAttribute(key)
    } else {
      element.setAttribute(key, value)
    }
  }
}

export const preservePrependedTextblock = (
  root: Y.XmlFragment,
  document: Node,
  transactions: readonly Transaction[],
  meta: BindingMetadata,
) => {
  const retained = findRetainedTextblock(document, transactions)
  if (!retained) {
    return false
  }
  const { before, after } = retained
  const plan = planInsertions(root, before, after, meta)
  if (
    !plan?.original ||
    !equalYTypePNode(plan.original, before.parent, undefined, { allowMissingDefaults: true })
  ) {
    return false
  }
  const { original, plans } = plan
  if (!plans.at(-1)?.additions.some(({ index }) => index < after.index(-1))) {
    return false
  }

  if (after.parentOffset > 0) {
    const prefix = normalizePNodeContent(
      after.parent.copy(after.parent.content.cut(0, after.parentOffset)),
    )
    const trailingText = prefix.at(-1)
    const firstExisting = original.get(0)
    if (firstExisting instanceof Y.XmlText && Array.isArray(trailingText)) {
      prefix.pop()
      firstExisting.applyDelta(
        trailingText.map(node => ({
          insert: node.text ?? '',
          attributes: marksToAttributes(node.marks, meta),
        })),
      )
      meta.mapping.set(firstExisting, normalizePNodeContent(after.parent)[prefix.length])
    }
    insertPChildren(original, 0, prefix, 0, prefix.length, meta)
  }
  updateRetainedAttributes(original, before.parent, after.parent)
  meta.mapping.set(original, after.parent)
  for (const { parent, next, additions } of plans) {
    for (const { index, node } of additions) {
      insertPChildren(parent, index, [node], 0, 1, meta)
    }
    meta.mapping.set(parent, next)
  }
  return true
}
