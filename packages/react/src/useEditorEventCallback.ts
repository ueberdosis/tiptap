import type { Editor } from '@tiptap/core'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

import { useEditorContext } from './Context.js'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/**
 * Returns a stable event handler callback that receives the current Tiptap `Editor`
 * as its first argument.
 *
 * Must be used inside an `<EditorView>` component.
 * @param callback Event handler receiving the `Editor` and any event arguments.
 * @returns A memoized callback forwarding arguments to `callback` with the active `Editor`.
 * @example
 * ```tsx
 * function BoldButton() {
 *   const onClick = useEditorEventCallback(editor => {
 *     editor.chain().focus().toggleBold().run()
 *   })
 *   return <button type="button" onClick={onClick}>Bold</button>
 * }
 * ```
 */
export function useEditorEventCallback<TArgs extends any[], TResult>(
  callback: (editor: Editor, ...args: TArgs) => TResult,
): (...args: TArgs) => TResult {
  const callbackRef = useRef(callback)
  const { editor } = useEditorContext()

  useIsomorphicLayoutEffect(() => {
    callbackRef.current = callback
  }, [callback])

  return useCallback(
    (...args: TArgs) => {
      if (!editor) {
        throw new Error(
          '[tiptap error]: useEditorEventCallback must be called inside an <EditorView> with an active editor.',
        )
      }

      return callbackRef.current(editor, ...args)
    },
    [editor],
  )
}
