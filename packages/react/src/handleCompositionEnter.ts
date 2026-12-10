import { type Editor, isAndroid } from '@tiptap/core'
import type { EditorView } from '@tiptap/pm/view'

import { dispatchEnterKey } from './dispatchEnterKey.js'
import type { FlushingEditorView } from './flushDOMChanges.js'
import { getSelectionContentDOM } from './getSelectionContentDOM.js'

function isCompositionEnter(editor: Editor, event: InputEvent): boolean {
  if (event.inputType !== 'insertCompositionText' || !event.data?.endsWith('\n')) {
    return false
  }

  return isAndroid() && !editor.isDestroyed && editor.isEditable
}

/** Finds the text that the keyboard is about to replace. */
function findTargetRange(view: EditorView, event: InputEvent): { from: number; to: number } | null {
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

function countSharedStart(first: string, second: string): number {
  let count = 0

  while (count < first.length && first[count] === second[count]) {
    count += 1
  }

  return count
}

/** Replaces the part of the composed word that the keyboard corrects. */
function correctWord(view: EditorView, event: InputEvent, word: string, correction: string): void {
  const range = word === correction ? null : findTargetRange(view, event)

  if (!range || !holdsWord(view, range.from, range.to, word)) {
    return
  }

  const kept = countSharedStart(word, correction)

  view.dispatch(view.state.tr.insertText(correction.slice(kept), range.from + kept, range.to))
}

/** Shows the hidden selection again and runs the normal Enter there. */
function runEnter(editor: Editor): void {
  if (!editor.isMounted) {
    return
  }

  const { view } = editor

  if (view.hasFocus()) {
    view.focus()
  }

  if (editor.isEditable) {
    dispatchEnterKey(view)
  }
}

/**
 * Handles an Enter that an Android keyboard sends inside a composition. The event cannot be
 * cancelled, but the browser changes nothing while there is no DOM selection.
 */
export function createCompositionEnterHandler(editor: Editor) {
  let word = ''
  let pendingEnter: ReturnType<typeof setTimeout> | null = null

  const hideSelection = () => {
    if (pendingEnter !== null && editor.isMounted) {
      editor.view.dom.ownerDocument.getSelection()?.removeAllRanges()
    }
  }

  const finishEnter = (enter: typeof pendingEnter) => {
    if (enter === null || enter !== pendingEnter) {
      return
    }

    clearTimeout(enter)
    pendingEnter = null
    runEnter(editor)
  }

  return {
    /** Hides the selection that the editor shows again after an update. */
    hideSelection,

    compositionUpdate({ data }: CompositionEvent): void {
      if (!data.endsWith('\n')) {
        word = data
      }

      hideSelection()
    },

    beforeInput(event: InputEvent): void {
      if (!isCompositionEnter(editor, event) || !getSelectionContentDOM(editor.view)) {
        return
      }

      const view = editor.view as FlushingEditorView

      // Commit only a scheduled flush, a full read would move the caret to the composition start
      view.domObserver.forceFlush()
      correctWord(view, event, word, (event.data ?? '').slice(0, -1))

      // Some keyboards do not end the composition after Enter
      const enter: typeof pendingEnter = setTimeout(() => finishEnter(enter))

      pendingEnter = enter
      hideSelection()
    },

    compositionEnd(): void {
      const enter = pendingEnter

      // Wait until ProseMirror has ended the composition
      queueMicrotask(() => finishEnter(enter))
    },
  }
}
