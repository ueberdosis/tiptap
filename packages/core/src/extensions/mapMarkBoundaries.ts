import type { Transaction } from '@tiptap/pm/state'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Mark } from '@tiptap/pm/model'

import {
  endsWithLetter,
  endsWord,
  findCorrectedWordEnd,
  findFinishedWordLength,
  findRestoredLength,
  findRewrittenEnd,
  findRewrittenStart,
  isRestoredText,
  isSeparator,
} from './rewrittenText.js'

export interface MarkBoundary {
  marks: readonly Mark[]
  from: number
  deletedOffset: number
  /** Text that a composition deleted before the boundary, in case the keyboard inserts it again. */
  deletedText: string
  /** The composition that deleted `deletedText`, the only one that can insert it again. */
  deletedComposition?: unknown
  /** Formatting of existing text after the caret, which stays at the end of rewritten text. */
  afterCaret: boolean
}

type BoundaryPosition = Pick<
  MarkBoundary,
  'from' | 'deletedOffset' | 'deletedText' | 'deletedComposition'
>

type CaretSuffixPosition = Pick<MarkBoundary, 'from' | 'deletedText' | 'deletedComposition'>

export type PendingMarks = readonly MarkBoundary[]

interface ChangedRange {
  oldStart: number
  oldEnd: number
  newStart: number
  /** Length of the new text that can hold the boundary. */
  available: number
  /** Whether added letters can complete the word before the boundary. */
  canComplete: boolean
}

interface WordEnds {
  /** Whether the old word ends at the boundary. */
  endsOldText: boolean
  /** Whether added letters can belong to the old word. */
  completesWord: boolean
  /** Whether a space or punctuation follows the rewritten text. */
  separatorFollows: boolean
}

const docAfter = (transaction: Transaction, index: number) =>
  transaction.docs[index + 1] ?? transaction.doc

const characterAfter = (doc: ProseMirrorNode, position: number) =>
  doc.resolve(position).nodeAfter?.text?.charAt(0) ?? ''

const textBefore = (doc: ProseMirrorNode, position: number) =>
  doc.resolve(position).nodeBefore?.text ?? ''

function hasRequestedMarks(doc: ProseMirrorNode, position: number, marks: readonly Mark[]) {
  const { nodeAfter, parent } = doc.resolve(position)

  return Mark.sameSet(nodeAfter?.marks ?? [], parent.type.allowedMarks(marks))
}

function textAfter(transaction: Transaction, index: number, from: number, to: number): string {
  return docAfter(transaction, index).textBetween(from, to)
}

function findWordEnds(
  transaction: Transaction,
  index: number,
  boundary: MarkBoundary,
  range: ChangedRange,
): WordEnds {
  const oldDoc = transaction.docs[index]
  const newDoc = docAfter(transaction, index)
  const addedFrom = range.newStart + Math.min(boundary.from - range.oldStart, range.available)

  return {
    endsOldText: boundary.from >= range.oldEnd && endsWord(characterAfter(oldDoc, boundary.from)),
    // Text that already has the requested marks was typed after the toggle
    completesWord:
      range.canComplete &&
      endsWithLetter(textBefore(oldDoc, boundary.from)) &&
      !hasRequestedMarks(newDoc, addedFrom, boundary.marks),
    separatorFollows: isSeparator(characterAfter(newDoc, range.newStart + range.available)),
  }
}

/** Places a boundary inside text that the keyboard rewrote or inserted again after deleting it. */
function findRewrittenOffset(
  oldText: string,
  newText: string,
  restoring: boolean,
  { endsOldText, completesWord, separatorFollows }: WordEnds,
): number | null {
  if (restoring) {
    return findRestoredLength(oldText, newText)
  }

  if (endsOldText && newText.startsWith(oldText)) {
    const addedText = newText.slice(oldText.length)

    return oldText.length + (completesWord ? findFinishedWordLength(addedText) : 0)
  }

  const end = findRewrittenEnd(oldText, newText)

  // A boundary inside the old word keeps its place, only the word end follows the correction
  return end !== null && endsOldText ? findCorrectedWordEnd(newText, end, separatorFollows) : end
}

/** Keeps the rest of a deleted word while the keyboard inserts only its beginning again. */
function keepRestoring(
  boundary: BoundaryPosition,
  deletedText: string,
  insertedText: string,
  newStart: number,
  restored: number | null,
): BoundaryPosition | null {
  if (restored !== insertedText.length || restored >= deletedText.length) {
    return null
  }

  return {
    from: newStart + restored,
    deletedOffset: deletedText.length - restored,
    deletedText: deletedText.slice(restored),
    deletedComposition: boundary.deletedComposition,
  }
}

/** Moves a boundary through text that a composition replaced, deleted or inserted again. */
function placeBoundary(
  transaction: Transaction,
  index: number,
  boundary: MarkBoundary,
  range: ChangedRange,
): BoundaryPosition {
  const oldText =
    transaction.docs[index].textBetween(range.oldStart, boundary.from) + boundary.deletedText
  const offset = boundary.from - range.oldStart + boundary.deletedOffset

  // Only a fully deleted composition is inserted again by the keyboard
  if (!range.available) {
    return {
      from: range.newStart,
      deletedOffset: offset,
      deletedText: oldText,
      deletedComposition: transaction.getMeta('composition'),
    }
  }

  const newText = textAfter(transaction, index, range.newStart, range.newStart + range.available)
  const restoring = boundary.deletedOffset > 0

  if (restoring && !isRestoredText(oldText, newText, range.oldStart === range.oldEnd)) {
    const withoutDeletedText = { ...boundary, deletedOffset: 0, deletedText: '' }

    return placeBoundary(transaction, index, withoutDeletedText, range)
  }

  // Positions only match characters in plain text
  const isPlainText = oldText.length === offset && newText.length === range.available
  const rewritten = isPlainText
    ? findRewrittenOffset(
        oldText,
        newText,
        restoring,
        findWordEnds(transaction, index, boundary, range),
      )
    : null
  const partlyRestored = restoring
    ? keepRestoring(boundary, oldText, newText, range.newStart, rewritten)
    : null

  return (
    partlyRestored ?? {
      from: range.newStart + (rewritten ?? Math.min(offset, range.available)),
      deletedOffset: 0,
      deletedText: '',
    }
  )
}

/** Checks whether a change rewrites the text before a boundary, inserts it again or adds text right at the boundary. */
function changesTextAtBoundary(
  { from, deletedOffset }: BoundaryPosition,
  range: { oldStart: number; oldEnd: number; compositionEnd: number },
): boolean {
  const isInsertion = range.oldStart === range.oldEnd

  if (from === range.oldStart) {
    return isInsertion || deletedOffset > 0
  }

  return !isInsertion && from > range.oldStart && from <= range.compositionEnd
}

function mapBoundary(
  pending: MarkBoundary,
  transaction: Transaction,
  canComplete: boolean,
): MarkBoundary {
  let position = pending

  for (const [index, map] of transaction.mapping.maps.entries()) {
    const { from } = position
    let next: MarkBoundary = { ...position, from: map.map(from, -1) }
    const caret = transaction.mapping.maps
      .slice(index + 1)
      .reduceRight(
        (caretPosition, nextMap) => nextMap.invert().map(caretPosition),
        transaction.selection.from,
      )

    map.forEach((oldStart, oldEnd, newStart, newEnd) => {
      const compositionEnd = Math.max(oldEnd, map.invert().map(caret))

      if (!changesTextAtBoundary(position, { oldStart, oldEnd, compositionEnd })) {
        return
      }

      // The caret can sit after existing text that an insertion did not add
      const end = oldStart === oldEnd ? newEnd : Math.max(newEnd, caret)
      const range = { oldStart, oldEnd, newStart, available: end - newStart, canComplete }

      next = { ...position, ...placeBoundary(transaction, index, position, range) }
    })
    position = next
  }

  return position
}

/** Moves formatting after the caret through text that a composition replaced, deleted or inserted again. */
function placeBoundaryAfterCaret(
  transaction: Transaction,
  index: number,
  boundary: CaretSuffixPosition,
  range: { oldEnd: number; newStart: number; newEnd: number },
): CaretSuffixPosition {
  const keptText = transaction.docs[index].textBetween(boundary.from, range.oldEnd)
  const oldText = boundary.deletedText + keptText
  const newText = textAfter(transaction, index, range.newStart, range.newEnd)

  // Remember the deleted text until the keyboard inserts it again
  if (!newText) {
    return {
      from: range.newStart,
      deletedText: oldText,
      deletedComposition: transaction.getMeta('composition'),
    }
  }

  // Positions only match characters in plain text
  const isPlainText =
    keptText.length === range.oldEnd - boundary.from &&
    newText.length === range.newEnd - range.newStart
  const start = isPlainText ? findRewrittenStart(oldText, newText) : null

  if (start === null && boundary.deletedText) {
    return {
      from: range.newEnd,
      deletedText: oldText,
      deletedComposition: boundary.deletedComposition,
    }
  }

  return {
    from: range.newStart + (start ?? Math.max(0, newText.length - oldText.length)),
    deletedText: '',
  }
}

/** Maps formatting after the caret, measuring its place in rewritten text from the end. */
function mapBoundaryAfterCaret(boundary: MarkBoundary, transaction: Transaction): MarkBoundary {
  let position: CaretSuffixPosition = boundary

  for (const [index, map] of transaction.mapping.maps.entries()) {
    const { from, deletedText } = position
    let next: CaretSuffixPosition = { ...position, from: map.map(from, 1) }

    map.forEach((oldStart, oldEnd, newStart, newEnd) => {
      const containsBoundary = from >= oldStart && from < oldEnd
      const restoresBoundary = deletedText !== '' && from === oldStart

      if (containsBoundary || restoresBoundary) {
        next = placeBoundaryAfterCaret(transaction, index, position, { oldEnd, newStart, newEnd })
      }
    })
    position = next
  }

  return { ...boundary, ...position }
}

/** Checks whether the text between `from` and the caret is still the start of the old text after the caret. */
function isSuffixBeforeCaret(
  original: MarkBoundary,
  from: number,
  transaction: Transaction,
): boolean {
  const { before, doc } = transaction
  const oldSuffix =
    original.deletedText + before.textBetween(original.from, before.resolve(original.from).end())

  return oldSuffix.startsWith(doc.textBetween(from, transaction.selection.from))
}

/** Keeps formatting after the caret from moving before the caret when the composition rewrote its text. */
function keepAfterCompositionCaret(
  original: MarkBoundary,
  mapped: MarkBoundary,
  transaction: Transaction,
): MarkBoundary {
  const caret = transaction.selection.from
  const { doc } = transaction

  if (!transaction.docChanged || mapped.deletedText || mapped.from >= caret) {
    return mapped
  }

  if (!doc.resolve(mapped.from).sameParent(doc.resolve(caret))) {
    return mapped
  }

  return isSuffixBeforeCaret(original, mapped.from, transaction)
    ? mapped
    : { ...mapped, from: caret }
}

/** Moves a boundary out of a character that takes two UTF-16 units, such as an emoji. */
function keepOutsideSurrogatePair(boundary: MarkBoundary, doc: ProseMirrorNode): MarkBoundary {
  const before = doc.textBetween(Math.max(0, boundary.from - 1), boundary.from)
  const after = doc.textBetween(boundary.from, Math.min(doc.content.size, boundary.from + 1))

  if (!/[\uD800-\uDBFF]/.test(before) || !/[\uDC00-\uDFFF]/.test(after)) {
    return boundary
  }

  // Formatting after the caret starts with the character, new formatting starts after it
  return { ...boundary, from: boundary.from + (boundary.afterCaret ? -1 : 1) }
}

/** Forgets deleted text once another composition changes the document, so its text counts as new. */
function forgetDeletedText(boundary: MarkBoundary, transaction: Transaction): MarkBoundary {
  const hasDeletedText = boundary.deletedOffset > 0 || boundary.deletedText !== ''

  if (!hasDeletedText || !transaction.docChanged) {
    return boundary
  }

  if (transaction.getMeta('composition') === boundary.deletedComposition) {
    return boundary
  }

  return { ...boundary, deletedOffset: 0, deletedText: '', deletedComposition: undefined }
}

/** Keeps every boundary at or after the previous one, so each range of marks stays valid. */
function keepBoundaryOrder(boundaries: PendingMarks): PendingMarks {
  let previous = 0

  return boundaries.map(boundary => {
    // Deleted text after the caret has no place until the keyboard inserts it again
    if (boundary.afterCaret && boundary.deletedText) {
      return boundary
    }

    previous = Math.max(boundary.from, previous)
    return { ...boundary, from: previous }
  })
}

/** Maps requested formatting boundaries through a transaction that a composition dispatched. */
export function mapMarkBoundaries(pending: PendingMarks, transaction: Transaction): PendingMarks {
  const boundaries = pending.map(boundary => forgetDeletedText(boundary, transaction))
  const newestToggle = boundaries.filter(boundary => !boundary.afterCaret).at(-1)
  // Text that waits after the caret is the rest of the word, so added letters do not complete it
  const isWordCut = boundaries.some(boundary => boundary.afterCaret && boundary.deletedText)

  return keepBoundaryOrder(
    boundaries
      .map(boundary =>
        boundary.afterCaret
          ? keepAfterCompositionCaret(
              boundary,
              mapBoundaryAfterCaret(boundary, transaction),
              transaction,
            )
          : mapBoundary(boundary, transaction, boundary === newestToggle && !isWordCut),
      )
      .map(boundary => keepOutsideSurrogatePair(boundary, transaction.doc)),
  )
}
