import type { Editor } from '@tiptap/core'
import { createContext, useContext } from 'react'

export type EditorContextValue = {
  editor: Editor | null
}

export const EditorContext = createContext<EditorContextValue>({
  editor: null,
})

/**
 * Returns the current editor instance from the nearest `<EditorView>`.
 */
export const useEditorContext = (): EditorContextValue => useContext(EditorContext)
