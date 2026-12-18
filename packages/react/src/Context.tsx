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
 * @returns An object containing the active `editor` instance, or `null` outside `<EditorView>`.
 * @example
 * ```tsx
 * function Toolbar() {
 *   const { editor } = useEditorContext()
 *   return <button onClick={() => editor?.chain().focus().toggleBold().run()}>Bold</button>
 * }
 * ```
 */
export const useEditorContext = (): EditorContextValue => useContext(EditorContext)
