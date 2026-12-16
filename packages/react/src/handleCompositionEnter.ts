import { type Editor, isAndroid, type Range } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { EditorState } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

import { dispatchEnterKey } from './dispatchEnterKey.js'
import type { FlushingEditorView } from './flushDOMChanges.js'
import { getSelectionContentDOM } from './getSelectionContentDOM.js'

/** The caret before other listeners handle the input. */
interface CaretBeforeInput {
  atBlockStart: boolean
  textblocks: number
}

interface PendingEnter extends CaretBeforeInput {
  timer: ReturnType<typeof setTimeout>
}

function isCompositionEnter(
  editor: Editor,
  event: InputEvent,
): event is InputEvent & { data: string } {
  if (event.inputType !== 'insertCompositionText' || !event.data?.endsWith('\n')) {
    return false
  }

  return isAndroid() && !editor.isDestroyed && editor.isEditable
}

/** Checks for a composed Enter in a React node view of this editor. */
function isOwnCompositionEnter(
  editor: Editor,
  event: InputEvent,
): event is InputEvent & { data: string } {
  return (
    isCompositionEnter(editor, event) &&
    event.composedPath().includes(editor.view.dom) &&
    getSelectionContentDOM(editor.view) !== null
  )
}

/** Reads a DOM change that ProseMirror has scheduled to read later. */
function flushScheduledChanges(view: EditorView): void {
  const { domObserver } = view as FlushingEditorView

  // A full read would move the caret to the composition start
  domObserver.forceFlush()
}

/** Finds the text that the keyboard is about to replace. */
function findTargetRange(view: EditorView, event: InputEvent): Range | null {
  const [range] = event.getTargetRanges()

  if (
    !range ||
    !view.dom.contains(range.startContainer) ||
    !view.dom.contains(range.endContainer)
  ) {
    return null
  }

  return {
    from: view.posAtDOM(range.startContainer, range.startOffset),
    to: view.posAtDOM(range.endContainer, range.endOffset),
  }
}

/** Checks whether the range still holds the composed word, right before the caret. */
function holdsWord(view: EditorView, from: number, to: number, word: string): boolean {
  const { doc, selection } = view.state

  return from <= to && to === selection.from && doc.textBetween(from, to) === word
}

/** Returns the length of the start that both texts share, without splitting a character. */
function countSharedStart(first: string, second: string): number {
  const firstCharacters = Array.from(first)
  const secondCharacters = Array.from(second)
  let count = 0

  while (count < firstCharacters.length && firstCharacters[count] === secondCharacters[count]) {
    count += 1
  }

  return firstCharacters.slice(0, count).join('').length
}

const reverse = (text: string) => Array.from(text).reverse().join('')

/** Writes text over part of a word. Letters added before the word take the formatting of its first letter. */
function writeIntoWord(view: EditorView, word: Range, part: Range, text: string): void {
  const { tr, doc, schema } = view.state

  if (part.to !== word.from || word.from === word.to) {
    view.dispatch(tr.insertText(text, part.from, part.to))
    return
  }

  // ProseMirror would give them the formatting of the text before the word
  view.dispatch(tr.insert(part.from, schema.text(text, doc.nodeAt(word.from)?.marks)))
}

/** Replaces only the changed part of the composed word, so the other letters keep their formatting. */
function correctWord(view: EditorView, event: InputEvent, word: string, correction: string): void {
  const range = word === correction ? null : findTargetRange(view, event)

  if (!range || !holdsWord(view, range.from, range.to, word)) {
    return
  }

  const start = countSharedStart(word, correction)
  const end = countSharedStart(reverse(word.slice(start)), reverse(correction.slice(start)))
  const part = { from: range.from + start, to: range.to - end }

  writeIntoWord(view, range, part, correction.slice(start, correction.length - end))
}

function countTextblocks(doc: ProseMirrorNode): number {
  let count = 0

  doc.descendants(node => {
    count += node.isTextblock ? 1 : 0
    return !node.isTextblock
  })

  return count
}

function readCaret(state: EditorState): CaretBeforeInput {
  return {
    atBlockStart: state.selection.$from.parentOffset === 0,
    textblocks: countTextblocks(state.doc),
  }
}

/** Reads the caret for an Enter in this editor. Returns null for other input. */
function readCaretBeforeInput(editor: Editor, event: InputEvent): CaretBeforeInput | null {
  if (!isOwnCompositionEnter(editor, event)) {
    return null
  }

  // Letters the keyboard typed may not be in the document yet
  flushScheduledChanges(editor.view)

  return readCaret(editor.state)
}

/** Checks whether other code split the block at the caret, like Enter would. */
function isAlreadySplit(state: EditorState, caret: CaretBeforeInput): boolean {
  return (
    !caret.atBlockStart &&
    state.selection.$from.parentOffset === 0 &&
    countTextblocks(state.doc) > caret.textblocks
  )
}

/** Runs the callback now and once more after all listeners of the event. */
function repeatAfterListeners(view: EditorView, event: Event, callback: () => void): void {
  callback()
  // Bubbling listeners on the window run last
  view.dom.ownerDocument.defaultView?.addEventListener(event.type, callback, { once: true })
}

/** Shows the hidden selection again, unless other code moved the focus. */
function showSelection(view: EditorView): void {
  if (view.hasFocus()) {
    view.focus()
  }
}

/** Shows the hidden selection again and runs the normal Enter there. */
function runEnter(editor: Editor, caret: CaretBeforeInput): void {
  if (!editor.isMounted) {
    return
  }

  showSelection(editor.view)

  if (editor.isEditable && !isAlreadySplit(editor.state, caret)) {
    dispatchEnterKey(editor.view)
  }
}

/**
 * Handles an Enter that an Android keyboard sends inside a composition. The event cannot be
 * cancelled, but the browser changes nothing while there is no DOM selection.
 */
export function createCompositionEnterHandler(editor: Editor) {
  let word = ''
  let pendingEnter: PendingEnter | null = null
  let caretBeforeInput: CaretBeforeInput | null = null

  const hideSelection = () => {
    if (pendingEnter !== null && editor.isMounted) {
      editor.view.dom.ownerDocument.getSelection()?.removeAllRanges()
    }
  }

  // Later listeners of the same event can show the selection again before the browser edits
  const hideSelectionAfter = (event: Event) =>
    repeatAfterListeners(editor.view, event, hideSelection)

  const finishEnter = (enter: PendingEnter | null) => {
    if (enter === null || enter !== pendingEnter) {
      return
    }

    clearTimeout(enter.timer)
    pendingEnter = null
    runEnter(editor, enter)
  }

  return {
    /** Hides the selection that the editor shows again after an update. */
    hideSelection,

    /** Saves the caret before other listeners can change the document. */
    saveCaret(event: InputEvent): void {
      caretBeforeInput = readCaretBeforeInput(editor, event)
    },

    compositionUpdate(event: CompositionEvent): void {
      if (!event.data.endsWith('\n')) {
        word = event.data
      }

      hideSelectionAfter(event)
    },

    beforeInput(event: InputEvent): void {
      if (!isOwnCompositionEnter(editor, event)) {
        return
      }

      const { view } = editor

      flushScheduledChanges(view)
      correctWord(view, event, word, event.data.slice(0, -1))

      const caret = caretBeforeInput ?? readCaret(view.state)
      // Some keyboards do not end the composition after Enter
      const enter: PendingEnter = { ...caret, timer: setTimeout(() => finishEnter(enter)) }

      pendingEnter = enter
      hideSelectionAfter(event)
    },

    compositionEnd(): void {
      const enter = pendingEnter

      // Wait until ProseMirror has ended the composition
      queueMicrotask(() => finishEnter(enter))
    },
  }
}
