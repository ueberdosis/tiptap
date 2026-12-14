import type { Transaction } from '@tiptap/pm/state'
import { Mapping } from '@tiptap/pm/transform'

import {
  copyCapturedTransactionEffects,
  scheduledRuleMetadata,
} from './copyCapturedTransactionEffects.js'
import { historyKey } from './updateCapturedHistory.js'

export function appendCapturedTransaction(target: Transaction, source: Transaction): void {
  const hadDocumentChanges = target.docChanged
  source.steps.forEach(step => target.step(step))

  if (source.selectionSet) {
    target.setSelection(source.selection.map(target.doc, new Mapping()))
  }

  if (source.storedMarksSet) {
    target.setStoredMarks(source.storedMarks)
  }

  if (source.docChanged) {
    for (const key of scheduledRuleMetadata) {
      if (target.getMeta(key) !== undefined) {
        target.setMeta(key, undefined)
      }
    }
  }

  copyCapturedTransactionEffects(source, target, hadDocumentChanges)

  const history = source.getMeta(historyKey)
  if (source.docChanged && (history || target.getMeta(historyKey))) {
    target.setMeta(historyKey, history)
  }
}
