import { ProseMirror, reactKeys, reactKeysPluginKey } from '@handlewithcare/react-prosemirror'
import type { Editor } from '@tiptap/core'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import type { EditorView as ProseMirrorEditorView } from '@tiptap/pm/view'
import type { ReactNode } from 'react'
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react'

import { EditorContext } from './Context.js'
import { createNativeMarkViewComponent } from './createNativeMarkViewComponent.js'
import { EditorViewContext } from './EditorViewContext.js'
import { extractExtensionViews } from './extractExtensionViews.js'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

const editorKeys = new WeakMap<Editor, number>()
let nextEditorKey = 1

function getEditorKey(editor: Editor): number {
  let key = editorKeys.get(editor)

  if (key === undefined) {
    key = nextEditorKey
    nextEditorKey += 1
    editorKeys.set(editor, key)
  }

  return key
}

export interface EditorViewProps {
  /**
   * The Tiptap editor instance. Renders `null` while `editor` is `null` or destroyed.
   */
  editor: Editor | null
  /**
   * When `true`, renders the editor as static, non-interactive HTML.
   * @default false
   */
  static?: boolean
  children?: ReactNode
}

function EditorViewInner({
  editor,
  static: isStatic = false,
  children,
}: {
  editor: Editor
  static: boolean
  children?: ReactNode
}) {
  // Ensure extension plugins and reactKeys are present before ProseMirror renders.
  editor.configurePlugins()

  if (!reactKeysPluginKey.get(editor.state)) {
    editor.registerPlugin(reactKeys())
  }

  const [, forceUpdate] = useReducer(count => count + 1, 0)
  const [nodeViewsVersion, bumpNodeViewsVersion] = useReducer(count => count + 1, 0)
  const renderedStateRef = useRef(editor.state)
  renderedStateRef.current = editor.state

  useIsomorphicLayoutEffect(() => {
    const unsubscribe = editor.subscribeViewSync(reason => {
      if (reason === 'nodeViews') {
        bumpNodeViewsVersion()
      } else {
        forceUpdate()
      }
    })

    if (editor.state !== renderedStateRef.current) {
      forceUpdate()
    }

    return unsubscribe
  }, [editor])

  const { editorProps } = editor.options
  const { isMounted, isInitialized } = editor

  const { nodeViewComponents, nodeViews, markViewComponents, markViews } = useMemo(() => {
    void nodeViewsVersion
    return extractExtensionViews(editor)
  }, [editor, nodeViewsVersion])

  const dispatchTransaction = useCallback(
    function (this: ProseMirrorEditorView | undefined, transaction: Transaction) {
      if (editor.isDestroyed) {
        return
      }

      // Attach the view early if a plugin dispatches during initial view commit (e.g. ySyncPlugin).
      if (!editor.isMounted && this?.state) {
        editor.attachView(this)
      }

      editor.getDispatchTransaction().call(this ?? editor.view, transaction)

      // Custom editorProps.dispatchTransaction may bypass editor.notifyViewSync().
      if (editor.options.editorProps?.dispatchTransaction) {
        forceUpdate()
      }
    },
    [editor],
  )

  const transformPastedHTML = useMemo(() => {
    void editorProps
    return editor.getTransformPastedHTML()
  }, [editor, editorProps])

  const attributes = useMemo(() => {
    void editorProps
    const baseAttributes = editor.getEditorViewAttributes()

    if (typeof baseAttributes === 'function') {
      return (state: EditorState) => {
        const resolved = baseAttributes(state)

        return {
          ...resolved,
          class: [resolved.class, 'tiptap'].filter(Boolean).join(' '),
        }
      }
    }

    return {
      ...baseAttributes,
      class: [baseAttributes.class, 'tiptap'].filter(Boolean).join(' '),
    }
  }, [editor, editorProps])

  const mergedNodeViews = useMemo(() => {
    const customNodeViews = editorProps?.nodeViews
    if (!customNodeViews) {
      return nodeViews
    }
    return { ...nodeViews, ...customNodeViews }
  }, [nodeViews, editorProps])

  const mergedMarkViewComponents = useMemo(() => {
    const customMarkViews = editorProps?.markViews
    if (!customMarkViews) {
      return markViewComponents
    }
    const wrappedCustomMarkViews = Object.fromEntries(
      Object.entries(customMarkViews).map(([name, constructor]) => [
        name,
        createNativeMarkViewComponent(constructor, name),
      ]),
    )
    return { ...markViewComponents, ...wrappedCustomMarkViews }
  }, [markViewComponents, editorProps])

  const editorContextValue = useMemo(() => ({ editor }), [editor])
  const viewContextValue = useMemo(
    () => ({
      editor,
      isMounted,
      isInitialized,
    }),
    [editor, isMounted, isInitialized],
  )

  return (
    <ProseMirror
      {...editorProps}
      static={isStatic}
      attributes={attributes}
      transformPastedHTML={transformPastedHTML}
      nodeViews={mergedNodeViews}
      markViews={markViews}
      nodeViewComponents={nodeViewComponents}
      markViewComponents={mergedMarkViewComponents}
      state={editor.state}
      dispatchTransaction={dispatchTransaction}
    >
      <EditorContext.Provider value={editorContextValue}>
        <EditorViewContext.Provider value={viewContextValue}>{children}</EditorViewContext.Provider>
      </EditorContext.Provider>
    </ProseMirror>
  )
}

/**
 * Provides the React ProseMirror editor context and renders editor children
 * such as toolbars, menus, and `<EditorContent />`.
 */
export function EditorView({ editor, static: isStatic = false, children }: EditorViewProps) {
  if (!editor || editor.isDestroyed) {
    return null
  }

  return (
    <EditorViewInner key={getEditorKey(editor)} editor={editor} static={isStatic}>
      {children}
    </EditorViewInner>
  )
}
