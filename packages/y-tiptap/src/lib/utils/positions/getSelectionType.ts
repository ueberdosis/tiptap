import type { Selection } from 'prosemirror-state'

/** Reads the JSON type of a selection. Returns undefined when its class does not provide one. */
export const getSelectionType = (selection: Selection): string | undefined => {
  try {
    const { type } = selection.toJSON()

    return typeof type === 'string' ? type : undefined
  } catch {
    return undefined
  }
}
