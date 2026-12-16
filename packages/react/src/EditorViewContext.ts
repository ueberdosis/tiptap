import type { Editor } from '@tiptap/core'
import { createContext } from 'react'

export interface EditorViewContextValue {
  editor: Editor
  isMounted: boolean
  isInitialized: boolean
}

export const EditorViewContext = createContext<EditorViewContextValue | null>(null)
