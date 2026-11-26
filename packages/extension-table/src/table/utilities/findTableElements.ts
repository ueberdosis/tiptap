import type { EditorView } from '@tiptap/pm/view'

import { findTableElement } from './findTableElement.js'

/**
 * Finds every `<table>` element the table node at a position is drawn in, in order.
 *
 * @param view - The editor view.
 * @param tablePos - The position of the table node.
 */
export type FindTableElements = (view: EditorView, tablePos: number) => HTMLTableElement[]

/**
 * Finds the one `<table>` element the editor view draws for a table node.
 */
export const findTableElements: FindTableElements = (view, tablePos) => {
  const element = findTableElement(view, tablePos)

  return element ? [element] : []
}
