import { useEditorEffect as useProseMirrorEditorEffect } from '@handlewithcare/react-prosemirror'
import type { Editor } from '@tiptap/core'
import type { DependencyList } from 'react'
import { useContext } from 'react'

import { useEditorContext } from './Context.js'
import { EditorViewContext } from './EditorViewContext.js'

/**
 * Registers a layout effect that runs after the editor view commits its latest
 * ProseMirror state and decorations.
 *
 * Must be used inside an `<EditorView>` component.
 * @param effect Callback receiving the mounted Tiptap `Editor` instance and optional cleanup.
 * @param dependencies Optional dependency array controlling when the effect re-runs.
 * @returns Nothing.
 * @example
 * ```tsx
 * function SelectionLogger() {
 *   useEditorEffect(editor => {
 *     console.log(editor.state.selection.from)
 *   }, [])
 *   return null
 * }
 * ```
 */
export function useEditorEffect(
  effect: (editor: Editor) => void | (() => void),
  dependencies?: DependencyList,
): void {
  const { editor } = useEditorContext()
  const viewContext = useContext(EditorViewContext)
  const isMounted = Boolean(viewContext?.isMounted)

  useProseMirrorEditorEffect(
    view => {
      if (isMounted && editor && !editor.isDestroyed && editor.isMounted && editor.view === view) {
        return effect(editor)
      }
    },
    dependencies ? [editor, isMounted, ...dependencies] : undefined,
  )
}
