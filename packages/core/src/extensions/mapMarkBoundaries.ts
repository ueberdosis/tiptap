import type { Transaction } from '@tiptap/pm/state'
import type { Mark, Node as ProseMirrorNode } from '@tiptap/pm/model'

import {
  endsWord,
  findCorrectedWordEnd,
  findFinishedWordLength,
  findRestoredLength,
  findRewrittenEnd,
  findRewrittenStart,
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

interface WordEnds {
  /** Whether the old word ends at the boundary. */
  endsOldText: boolean
  /** Whether a space or punctuation follows the rewritten text. */
  separatorFollows: boolean
}

const docAfter = (transaction: Transaction, index: number) =>
  transaction.docs[index + 1] ?? transaction.doc

const characterAfter = (doc: ProseMirrorNode, position: number) =>
  doc.resolve(position).nodeAfter?.text?.charAt(0) ?? ''

const characterBefore = (doc: ProseMirrorNode, position: number) =>
  doc.resolve(position).nodeBefore?.text?.slice(-1) ?? ''

function textAfter(transaction: Transaction, index: number, from: number, to: number): string {
  return docAfter(transaction, index).textBetween(from, to)
}

function findWordEnds(
  transaction: Transaction,
  index: number,
  boundary: BoundaryPosition,
  range: { oldEnd: number; newStart: number; available: number },
): WordEnds {
  const oldNext = characterAfter(transaction.docs[index], boundary.from)
  const newNext = characterAfter(docAfter(transaction, index), range.newStart + range.available)

  return {
    endsOldText: boundary.from >= range.oldEnd && endsWord(oldNext),
    separatorFollows: isSeparator(newNext),
  }
}

/** Places a boundary inside text that the keyboard rewrote or inserted again after deleting it. */
function findRewrittenOffset(
  oldText: string,
  newText: string,
  restoring: boolean,
  { endsOldText, separatorFollows }: WordEnds,
): number | null {
  if (restoring) {
    return findRestoredLength(oldText, newText)
  }

  const end = findRewrittenEnd(oldText, newText)

  // A boundary inside the old word keeps its place, only the word end follows the correction
  return end !== null && endsOldText
    ? findCorrectedWordEnd(oldText, newText, end, separatorFollows)
    : end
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
  boundary: BoundaryPosition,
  range: { oldStart: number; oldEnd: number; newStart: number; available: number },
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

/** Keeps letters that the keyboard adds to the word before the boundary, together with a space or punctuation, in that word. */
function skipFinishedWord(
  transaction: Transaction,
  index: number,
  from: number,
  range: { newStart: number; newEnd: number },
): number {
  const oldDoc = transaction.docs[index]

  if (endsWord(characterBefore(oldDoc, from)) || !endsWord(characterAfter(oldDoc, from))) {
    return range.newStart
  }

  const insertedText = textAfter(transaction, index, range.newStart, range.newEnd)

  // Positions only match characters in plain text
  if (insertedText.length !== range.newEnd - range.newStart) {
    return range.newStart
  }

  return range.newStart + findFinishedWordLength(insertedText)
}

function mapBoundary(pending: MarkBoundary, transaction: Transaction): MarkBoundary {
  let position: BoundaryPosition = pending

  for (const [index, map] of transaction.mapping.maps.entries()) {
    const { from, deletedOffset } = position
    let next: BoundaryPosition = { ...position, from: map.map(from, -1) }
    const caret = transaction.mapping.maps
      .slice(index + 1)
      .reduceRight(
        (caretPosition, nextMap) => nextMap.invert().map(caretPosition),
        transaction.selection.from,
      )

    map.forEach((oldStart, oldEnd, newStart, newEnd) => {
      const compositionEnd = Math.max(oldEnd, map.invert().map(caret))
      const containsBoundary = oldStart < oldEnd && from > oldStart && from <= compositionEnd
      const restoresBoundary = deletedOffset > 0 && from === oldStart
      const insertsAtBoundary = oldStart === oldEnd && from === oldStart && !deletedOffset

      if (containsBoundary || restoresBoundary) {
        const available = Math.max(newEnd, caret) - newStart

        next = placeBoundary(transaction, index, position, {
          oldStart,
          oldEnd,
          newStart,
          available,
        })
      } else if (insertsAtBoundary) {
        next = { ...next, from: skipFinishedWord(transaction, index, from, { newStart, newEnd }) }
      }
    })
    position = next
  }

  return { ...pending, ...position }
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
  let previousInDocument = 0

  return boundaries.map(boundary => {
    // Deleted text after the caret has no place until the keyboard inserts it again
    if (boundary.afterCaret && boundary.deletedText) {
      return boundary
    }

    // Text after the caret is still in the document, so deleted text before it does not count
    const floor = boundary.afterCaret ? previousInDocument : previous - boundary.deletedOffset
    const from = Math.max(boundary.from, floor)

    previous = from + boundary.deletedOffset
    previousInDocument = from
    return { ...boundary, from }
  })
}

/** Maps requested formatting boundaries through a transaction that a composition dispatched. */
export function mapMarkBoundaries(pending: PendingMarks, transaction: Transaction): PendingMarks {
  return keepBoundaryOrder(
    pending
      .map(boundary => forgetDeletedText(boundary, transaction))
      .map(boundary =>
        boundary.afterCaret
          ? keepAfterCompositionCaret(
              boundary,
              mapBoundaryAfterCaret(boundary, transaction),
              transaction,
            )
          : mapBoundary(boundary, transaction),
      )
      .map(boundary => keepOutsideSurrogatePair(boundary, transaction.doc)),
  )
}
