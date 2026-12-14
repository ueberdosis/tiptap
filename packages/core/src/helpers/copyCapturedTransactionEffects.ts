import type { Transaction } from '@tiptap/pm/state'

import { historyKey } from './updateCapturedHistory.js'

export const scheduledRuleMetadata = ['applyInputRules', 'applyPasteRules'] as const
const replayControlledMetadata = new Set([
  historyKey.key,
  'addToHistory',
  'preventUpdate',
  'appendedTransaction',
  'rebased',
  'preventDispatch',
])

export function copyCapturedTransactionEffects(
  source: Transaction,
  target: Transaction,
  hadDocumentChanges: boolean,
): void {
  if (source.scrolledIntoView) {
    target.scrollIntoView()
  }

  const sameDocument = source.doc.eq(target.doc)
  // ProseMirror exposes metadata lookup, but only its runtime transaction stores the list of keys.
  const { meta } = source as unknown as { meta: Record<string, unknown> }
  for (const [key, value] of Object.entries(meta)) {
    if (replayControlledMetadata.has(key)) {
      continue
    }

    if (!sameDocument && scheduledRuleMetadata.some(rule => rule === key)) {
      continue
    }

    copyMetadataEntry(key, value, target)
  }

  copyDocumentFlag(source, target, hadDocumentChanges, 'addToHistory', false)
  copyDocumentFlag(source, target, hadDocumentChanges, 'preventUpdate', true)
}

function copyMetadataEntry(key: string, value: unknown, target: Transaction): void {
  const opposite = key === 'focus' ? 'blur' : key === 'blur' ? 'focus' : null
  if (value && opposite && target.getMeta(opposite)) {
    target.setMeta(opposite, undefined)
  }

  target.setMeta(key, value)
}

function copyDocumentFlag(
  source: Transaction,
  target: Transaction,
  hadDocumentChanges: boolean,
  key: 'addToHistory' | 'preventUpdate',
  optOut: boolean,
): void {
  const previous = target.getMeta(key)
  // A combined edit opts out only when every document change opted out.
  if (!source.docChanged || (hadDocumentChanges && previous !== optOut)) {
    return
  }

  const flag = source.getMeta(key)
  if (flag !== undefined || previous !== undefined) {
    target.setMeta(key, flag)
  }
}
