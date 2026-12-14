import type { Transaction } from '@tiptap/pm/state'
import { Mapping } from '@tiptap/pm/transform'

import { historyKey } from './updateCapturedHistory.js'

export function appendCapturedTransaction(target: Transaction, source: Transaction): void {
  source.steps.forEach(step => target.step(step))

  if (source.selectionSet) {
    target.setSelection(source.selection.map(target.doc, new Mapping()))
  }

  if (source.storedMarksSet) {
    target.setStoredMarks(source.storedMarks)
  }

  const history = source.getMeta(historyKey)
  if (source.docChanged && (history || target.getMeta(historyKey))) {
    target.setMeta(historyKey, history)
  }
}
