import type { EditorView } from '@tiptap/core/pm/view'

/**
 * Finds the `<table>` element of the table node at a position, also when a node view wraps
 * it in other elements.
 *
 * @param view - The editor view.
 * @param tablePos - The position of the table node.
 */
export function findTableElement(view: EditorView, tablePos: number): HTMLTableElement | null {
  let dom: Node | null = view.domAtPos(tablePos + 1).node

  while (dom && dom.nodeName !== 'TABLE') {
    dom = dom.parentNode
  }

  return dom as HTMLTableElement | null
}
