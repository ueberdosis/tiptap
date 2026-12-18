import type { Transaction } from '@tiptap/pm/state'

import { historyKey } from './updateCapturedHistory.js'

const pendingHistory = new WeakMap<Transaction, Transaction>()

export function preserveShortcutHistory(source: Transaction, target: Transaction): void {
  const meta = source.getMeta(historyKey)
  if (meta && !target.steps.length && source.before.eq(target.doc)) {
    pendingHistory.set(target, source)
  }
}

export function applyShortcutHistory(transaction: Transaction): void {
  const history = pendingHistory.get(transaction)
  pendingHistory.delete(transaction)

  if (
    history &&
    history.steps.length === transaction.steps.length &&
    history.doc.eq(transaction.doc)
  ) {
    transaction.setMeta(historyKey, history.getMeta(historyKey))
  }
}
