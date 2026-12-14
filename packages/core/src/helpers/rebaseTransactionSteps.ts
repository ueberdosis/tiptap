import type { Transaction } from '@tiptap/pm/state'
import type { Mapping } from '@tiptap/pm/transform'

import { copyCapturedTransactionEffects } from './copyCapturedTransactionEffects.js'

export function rebaseTransactionSteps(
  source: Transaction,
  target: Transaction,
  priorMapping: Mapping = target.mapping,
): void {
  const { steps } = source
  const hadDocumentChanges = target.docChanged
  const mapping = source.mapping.invert()
  mapping.appendMapping(priorMapping)

  steps.forEach((step, index) => {
    // Pair each inverted step with its rebased copy to preserve edits to inserted content.
    const inverseIndex = steps.length - index - 1
    const rebasedStep = step.map(mapping.slice(inverseIndex + 1))

    if (rebasedStep && !target.maybeStep(rebasedStep).failed) {
      mapping.appendMap(rebasedStep.getMap(), inverseIndex)
    }
  })

  if (source.selectionSet) {
    target.setSelection(source.selection.map(target.doc, mapping))
  }

  if (source.storedMarksSet) {
    target.setStoredMarks(source.storedMarks)
  }

  copyCapturedTransactionEffects(source, target, hadDocumentChanges)
}
