import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Mark } from '@tiptap/pm/model'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import { Plugin, PluginKey } from '@tiptap/pm/state'

import type { MarkBoundary, PendingMarks } from './mapMarkBoundaries.js'
import { mapMarkBoundaries } from './mapMarkBoundaries.js'

const pluginKey = new PluginKey<PendingMarks | null>('androidStoredMarks')

function createBoundary(marks: readonly Mark[], from: number, afterCaret: boolean): MarkBoundary {
  return { marks, from, deletedOffset: 0, deletedText: '', afterCaret }
}

/** Saves the formatting of the existing text between `from` and `to`. */
function captureTextBoundaries(
  doc: ProseMirrorNode,
  from: number,
  to: number,
  afterCaret: boolean,
): MarkBoundary[] {
  const boundaries: MarkBoundary[] = []

  doc.nodesBetween(from, to, (node, position) => {
    if (node.isText) {
      boundaries.push(createBoundary(node.marks, Math.max(position, from), afterCaret))
    }
  })

  return boundaries
}

function capturePendingMarks(
  transaction: Transaction,
  pending: PendingMarks | null,
): PendingMarks | null {
  if (!transaction.selection.empty || !transaction.storedMarks) {
    return null
  }

  const { $from, from } = transaction.selection
  const { doc } = transaction
  const before =
    pending?.filter(
      boundary => !boundary.afterCaret && boundary.from + boundary.deletedOffset < from,
    ) ?? captureTextBoundaries(doc, $from.start(), from, false)
  const after =
    pending?.filter(boundary => boundary.afterCaret) ??
    captureTextBoundaries(doc, from, $from.end(), true)

  return [...before, createBoundary(transaction.storedMarks, from, false), ...after]
}

function shouldClearPendingMarks(transaction: Transaction, compositionEvent: boolean): boolean {
  if (transaction.getMeta('composition')) {
    return false
  }

  return transaction.docChanged || (transaction.selectionSet && !compositionEvent)
}

function applyPendingMarks(
  transaction: Transaction,
  pending: PendingMarks | null,
  compositionEvent: boolean,
): PendingMarks | null {
  const applied = transaction.getMeta(pluginKey) as PendingMarks | null | undefined

  if (applied !== undefined) {
    return applied
  }

  if (transaction.storedMarksSet && !transaction.docChanged) {
    return capturePendingMarks(transaction, pending)
  }

  if (!pending) {
    return null
  }

  if (shouldClearPendingMarks(transaction, compositionEvent)) {
    return null
  }

  return mapMarkBoundaries(pending, transaction)
}

function applyMarkBoundary(
  transaction: Transaction,
  requestedMarks: readonly Mark[],
  from: number,
  to: number,
): void {
  transaction.doc.nodesBetween(from, to, (node, position, parent) => {
    if (!node.isText || !parent) {
      return
    }

    const marks = parent.type.allowedMarks(requestedMarks)

    if (Mark.sameSet(node.marks, marks)) {
      return
    }

    const start = Math.max(position, from)
    const end = Math.min(position + node.nodeSize, to)

    transaction.removeMark(start, end)
    marks.forEach(mark => transaction.addMark(start, end, mark))
  })
}

function findCompositionRange(oldState: EditorState, newState: EditorState) {
  let from = oldState.doc.content.findDiffStart(newState.doc.content)
  const end = oldState.doc.content.findDiffEnd(newState.doc.content)

  if (from === null || !end) {
    return null
  }

  if (end.a < from && oldState.doc.content.size < newState.doc.content.size) {
    const insertedSize = end.b - end.a

    from = Math.max(end.a, Math.min(from, newState.selection.from - insertedSize))
    return { from, to: from + insertedSize }
  }

  const overlap = Math.max(0, from - Math.min(end.a, end.b))
  const to = end.b + overlap

  return {
    from,
    to:
      oldState.doc.content.size < newState.doc.content.size
        ? Math.max(to, newState.selection.from)
        : to,
  }
}

function appendPendingMarks(
  transactions: readonly Transaction[],
  oldState: EditorState,
  newState: EditorState,
): Transaction | null {
  const pending = pluginKey.getState(newState)
  const composedText = transactions.some(
    transaction => transaction.docChanged && transaction.getMeta('composition'),
  )

  if (!pending || !newState.selection.empty || !composedText) {
    return null
  }

  const range = findCompositionRange(oldState, newState)

  if (!range) {
    return null
  }

  const from = Math.max(range.from, pending[0].from + pending[0].deletedOffset)
  const { to } = range

  if (from >= to) {
    return null
  }

  const transaction = newState.tr

  pending.forEach((boundary, index) => {
    const next = pending[index + 1]
    const rangeStart = Math.max(from, boundary.from + boundary.deletedOffset)
    const rangeEnd = next ? Math.min(to, next.from + next.deletedOffset) : to

    if (rangeStart < rangeEnd) {
      applyMarkBoundary(transaction, boundary.marks, rangeStart, rangeEnd)
    }
  })
  transaction.setMeta(pluginKey, pending)
  return transaction.steps.length ? transaction : null
}

export function createAndroidStoredMarksPlugin(): Plugin<PendingMarks | null> {
  let compositionEvent = false
  let compositionTimeout: ReturnType<typeof setTimeout> | undefined
  const startCompositionEvent = () => {
    compositionEvent = true
    clearTimeout(compositionTimeout)
    compositionTimeout = setTimeout(() => {
      compositionEvent = false
    }, 0)
    return false
  }
  const clearPendingMarks = (view: { state: EditorState; dispatch: (tr: Transaction) => void }) => {
    compositionEvent = false

    if (pluginKey.getState(view.state)) {
      view.dispatch(view.state.tr.setMeta(pluginKey, null))
    }

    return false
  }

  return new Plugin<PendingMarks | null>({
    key: pluginKey,
    state: {
      init: () => null,
      apply: (transaction, pending) => applyPendingMarks(transaction, pending, compositionEvent),
    },
    props: {
      handleDOMEvents: {
        compositionstart: startCompositionEvent,
        compositionupdate: startCompositionEvent,
        compositionend: startCompositionEvent,
        blur: clearPendingMarks,
        pointerdown: clearPendingMarks,
      },
    },
    appendTransaction: appendPendingMarks,
    view: () => ({ destroy: () => clearTimeout(compositionTimeout) }),
  })
}
