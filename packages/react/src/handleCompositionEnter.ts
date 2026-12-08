import { type Editor, isAndroid } from '@tiptap/core'
import type { Fragment, Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { TextSelection } from '@tiptap/pm/state'
import { Mapping } from '@tiptap/pm/transform'
import type { EditorView } from '@tiptap/pm/view'

import { dispatchEnterKey } from './dispatchEnterKey.js'
import { type FlushingEditorView, flushDOMChanges } from './flushDOMChanges.js'
import { getSelectionContentDOM } from './getSelectionContentDOM.js'

/** The caret and the text after it, saved before the browser splits the content natively. */
interface CompositionEnter {
  /** Whether a change other than the keyboard input deleted the saved text after the caret, or edited it after the browser moved it. */
  changedElsewhere: boolean
  contentDOM: HTMLElement
  /** The part of the paragraph before the caret that changes other than the keyboard input edited, as offsets. */
  headEdit: { from: number; to: number }
  /** The text before the caret, as it was when the keyboard sent Enter. */
  head: Fragment
  /** Every change made to the document since the caret was saved. */
  mapping: Mapping
  position: number
  tail: Fragment
}

const endsWithNewline = (data: string | null) => data?.endsWith('\n') ?? false

function isCompositionEnter(editor: Editor, event: InputEvent): boolean {
  if (event.inputType !== 'insertCompositionText' || !endsWithNewline(event.data)) {
    return false
  }

  return isAndroid() && !editor.isDestroyed && editor.isEditable
}

/** Saves the caret and the text after it when an Android keyboard sends Enter inside a composition. */
function captureCompositionEnter(editor: Editor, event: InputEvent): CompositionEnter | null {
  if (!isCompositionEnter(editor, event)) {
    return null
  }

  const view = editor.view as FlushingEditorView
  const contentDOM = getSelectionContentDOM(view)

  if (!contentDOM) {
    return null
  }

  // Commit only a scheduled flush, a full read would move the caret to the composition start
  view.domObserver.forceFlush()

  const { $from, empty } = view.state.selection

  if (!empty || !$from.parent.isTextblock) {
    return null
  }

  return {
    changedElsewhere: false,
    contentDOM,
    headEdit: { from: Number.POSITIVE_INFINITY, to: 0 },
    head: $from.parent.content.cut(0, $from.parentOffset),
    mapping: new Mapping(),
    position: $from.pos,
    tail: $from.parent.content.cut($from.parentOffset),
  }
}

/** Checks whether a change replaces text between `from` and `to`, or inserts content inside that range. */
function touchesRange(start: number, end: number, from: number, to: number): boolean {
  if (start === end) {
    return start > from && start < to
  }

  return start < to && end > from
}

/** Checks whether `changes` edit the text after the caret. */
function changesTail({ mapping, position, tail }: CompositionEnter, changes: Mapping): boolean {
  let from = mapping.map(position, -1)
  let to = mapping.map(position + tail.size, 1)

  return changes.maps.some(map => {
    let touched = false

    map.forEach((start, end) => {
      touched ||= touchesRange(start, end, from, to)
    })
    from = map.map(from, -1)
    to = map.map(to, 1)
    return touched
  })
}

/** Checks whether the keyboard input, or a plugin reacting to it, made the transaction. */
function isKeyboardChange(transaction: Transaction): boolean {
  const appended = transaction.getMeta('appendedTransaction') as Transaction | undefined

  return Boolean(transaction.getMeta('composition') ?? appended?.getMeta('composition'))
}

/** Returns the offsets in the paragraph where `transaction` changes the text before the caret, or `null`. */
function findHeadEdit(
  { mapping, position }: CompositionEnter,
  transaction: Transaction,
): { from: number; to: number } | null {
  const to = mapping.map(position, -1)
  const from = transaction.before.resolve(to).start()
  const newFrom = transaction.mapping.map(from, 1)
  const newTo = transaction.mapping.map(to, -1)

  if (newTo < newFrom) {
    return { from: 0, to: Number.POSITIVE_INFINITY }
  }

  const before = transaction.before.slice(from, to).content
  const after = transaction.doc.slice(newFrom, newTo).content
  const start = before.findDiffStart(after)

  return start === null ? null : { from: start, to: before.findDiffEnd(after)?.b ?? start }
}

const textOf = (content: Fragment) =>
  content.textBetween(0, content.size, '', node => node.type.name)

/** Checks that the text after the caret is still in the document, even if its formatting changed. */
function isTailKept({ mapping, position, tail }: CompositionEnter, doc: ProseMirrorNode): boolean {
  const from = mapping.map(position, 1)

  if (!tail.size || mapping.map(position + tail.size, -1) - from !== tail.size) {
    return false
  }

  const $from = doc.resolve(from)

  return (
    textOf($from.parent.content.cut($from.parentOffset, $from.parentOffset + tail.size)) ===
    textOf(tail)
  )
}

/** Saves the text after the caret again when another change edits it before the browser moves it. */
function recaptureTail(saved: CompositionEnter, doc: ProseMirrorNode): void {
  const position = saved.mapping.map(saved.position, 1)
  const $position = doc.resolve(position)
  const tail = $position.parent.content.cut($position.parentOffset)

  if (tail.eq(saved.tail)) {
    return
  }

  // Text that another change deleted stays deleted
  if (!tail.size) {
    saved.changedElsewhere = true
    return
  }

  saved.mapping = new Mapping()
  saved.position = position
  saved.tail = tail
}

/** Widens the saved edited part of the text before the caret to cover the edit in `transaction`. */
function recordHeadEdit(saved: CompositionEnter, transaction: Transaction): void {
  const edit = findHeadEdit(saved, transaction)

  if (edit) {
    saved.headEdit = {
      from: Math.min(saved.headEdit.from, edit.from),
      to: Math.max(saved.headEdit.to, edit.to),
    }
  }
}

function trackTransaction(saved: CompositionEnter, transaction: Transaction): void {
  // Keyboard input may rewrite the text, only other changes make the saved text stale
  const isOtherChange = transaction.docChanged && !transaction.getMeta('composition')
  const tailInPlace = isOtherChange && isTailKept(saved, transaction.before)

  if (isOtherChange && !tailInPlace && changesTail(saved, transaction.mapping)) {
    saved.changedElsewhere = true
  }

  if (transaction.docChanged && !isKeyboardChange(transaction)) {
    recordHeadEdit(saved, transaction)
  }

  saved.mapping.appendMapping(transaction.mapping)

  if (tailInPlace) {
    recaptureTail(saved, transaction.doc)
  }
}

/** Checks whether another change already split the block at the caret. */
function isSplitAtCaret({ mapping, position }: CompositionEnter, doc: ProseMirrorNode): boolean {
  return (
    doc.resolve(mapping.map(position, -1)).parent !== doc.resolve(mapping.map(position, 1)).parent
  )
}

function removeSplitCopies(contentDOM: HTMLElement): void {
  Array.from(contentDOM.parentElement?.children ?? [])
    .filter(
      element => element !== contentDOM && element.hasAttribute('data-node-view-content-react'),
    )
    .forEach(element => element.remove())
}

/** Checks whether the document already handled the Enter or another change made the saved text stale. */
function isRepairNeeded(saved: CompositionEnter, doc: ProseMirrorNode): boolean {
  return !saved.changedElsewhere && !isSplitAtCaret(saved, doc) && !isTailKept(saved, doc)
}

/** Returns the text before the caret with the formatting it had when Enter was sent, keeping other edits, if the text is unchanged. */
function findRestoredHead(saved: CompositionEnter, current: Fragment): Fragment | null {
  const { head, headEdit } = saved

  if (current.size !== head.size || textOf(current) !== textOf(head)) {
    return null
  }

  const from = Math.min(headEdit.from, current.size)
  const to = Math.min(Math.max(headEdit.to, from), current.size)

  return head.cut(0, from).append(current.cut(from, to)).append(head.cut(to))
}

/** Puts the saved text back after the composed word, which the keyboard may have corrected. */
function restoreTail(view: EditorView, saved: CompositionEnter): void {
  const { mapping, position, tail } = saved
  const end = mapping.map(position + tail.size, 1)
  const $end = view.state.doc.resolve(end)
  // Reading the native split can move formatting between the composed word and the moved text
  const current = $end.parent.content.cut(0, $end.parentOffset)
  const head = findRestoredHead(saved, current) ?? current
  const lostOffset = current.findDiffStart(head)
  const lost = lostOffset === null ? null : $end.start() + lostOffset
  // Start at the caret so undo reverts the restore together with the keyboard change
  const from = Math.min(lost ?? end, mapping.map(position, 1))
  const content = head.cut(from - $end.start()).append(tail)
  const transaction = view.state.tr.replaceWith(from, end, content)

  view.dispatch(transaction.setSelection(TextSelection.create(transaction.doc, end)))
}

/** Restores the text after the caret that the native split removed and runs the Enter handlers. */
function repairCompositionEnter(editor: Editor, saved: CompositionEnter): void {
  if (editor.isDestroyed) {
    return
  }

  const { view } = editor

  flushDOMChanges(view)
  // The editor never reads these copies, so they would only show text the document does not have
  removeSplitCopies(saved.contentDOM)

  // Leave every other case to ProseMirror, which handles some native splits after the composition
  if (!isRepairNeeded(saved, view.state.doc)) {
    return
  }

  restoreTail(view, saved)
  dispatchEnterKey(view)
}

/** Follows one Enter that an Android keyboard sends inside a composition, from `beforeinput` to its repair. */
export function createCompositionEnterTracker(editor: Editor) {
  let saved: CompositionEnter | null = null

  return {
    beforeInput(event: InputEvent): void {
      saved = captureCompositionEnter(editor, event)
    },

    mapTransactions(transactions: readonly Transaction[]): void {
      transactions.forEach(transaction => saved && trackTransaction(saved, transaction))
    },

    compositionEnd(event: CompositionEvent): void {
      const current = saved

      if (!current || !endsWithNewline(event.data)) {
        saved = null
        return
      }

      // Repair once ProseMirror has ended the composition
      queueMicrotask(() => {
        repairCompositionEnter(editor, current)

        if (saved === current) {
          saved = null
        }
      })
    },
  }
}
