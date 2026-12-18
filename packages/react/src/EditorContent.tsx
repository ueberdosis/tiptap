import {
  ProseMirrorDoc,
  useEditorEffect as useProseMirrorEditorEffect,
} from '@handlewithcare/react-prosemirror'
import type { Editor } from '@tiptap/core'
import type { ElementType, ForwardedRef, HTMLProps } from 'react'
import React, { forwardRef, useContext, useEffect, useLayoutEffect, useMemo } from 'react'
import ReactDOM from 'react-dom'
import { useSyncExternalStore } from 'use-sync-external-store/shim/index.js'

import type { ContentComponent, EditorWithContentComponent } from './Editor.js'
import { EditorViewContext } from './EditorViewContext.js'
import type { ReactRenderer } from './ReactRenderer.js'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

const Portals: React.FC<{ contentComponent: ContentComponent }> = ({ contentComponent }) => {
  const renderers = useSyncExternalStore(
    contentComponent.subscribe,
    contentComponent.getSnapshot,
    contentComponent.getServerSnapshot,
  )

  return <>{Object.values(renderers)}</>
}

export interface EditorContentProps extends Omit<HTMLProps<HTMLElement>, 'as' | 'ref'> {
  as?: ElementType
}

export function createContentComponent(): ContentComponent {
  const subscribers = new Set<() => void>()
  const portals = new Map<string, React.ReactPortal>()
  let renderers: Record<string, React.ReactPortal> = {}
  let hasPendingChanges = false
  let isNotificationQueued = false

  const notifySubscribers = () => {
    if (isNotificationQueued || !subscribers.size) {
      return
    }

    isNotificationQueued = true

    queueMicrotask(() => {
      isNotificationQueued = false
      subscribers.forEach(subscriber => subscriber())
    })
  }

  // Copy the portals once per read, not once per node view change
  const getRenderers = () => {
    if (hasPendingChanges) {
      renderers = Object.fromEntries(portals)
      hasPendingChanges = false
    }

    return renderers
  }

  return {
    subscribe(callback: () => void) {
      subscribers.add(callback)
      return () => {
        subscribers.delete(callback)
      }
    },
    getSnapshot: getRenderers,
    getServerSnapshot: getRenderers,
    setRenderer(id: string, renderer: ReactRenderer) {
      portals.set(id, ReactDOM.createPortal(renderer.reactElement, renderer.element, id))
      hasPendingChanges = true
      notifySubscribers()
    },
    removeRenderer(id: string) {
      if (!portals.delete(id)) {
        return
      }

      hasPendingChanges = true
      notifySubscribers()
    },
  }
}

function EditorContentInner({
  editor,
  forwardedRef,
  ...props
}: EditorContentProps & { editor: Editor; forwardedRef: ForwardedRef<HTMLElement> }) {
  const contentComponent = useMemo(() => createContentComponent(), [editor])

  useIsomorphicLayoutEffect(() => {
    const editorWithContent = editor as EditorWithContentComponent

    editorWithContent.contentComponent = contentComponent
    editorWithContent.isEditorContentInitialized = true

    return () => {
      if (editorWithContent.contentComponent === contentComponent) {
        editorWithContent.isEditorContentInitialized = false
        editorWithContent.contentComponent = null
      }
    }
  }, [editor, contentComponent])

  useProseMirrorEditorEffect(
    view => {
      if (editor.isDestroyed) {
        return
      }

      editor.attachView(view)

      return () => {
        editor.detachView(view)
      }
    },
    [editor],
  )

  return (
    <>
      <ProseMirrorDoc ref={forwardedRef} {...props} />
      <Portals contentComponent={contentComponent} />
    </>
  )
}

/**
 * Renders the editable ProseMirror document and any `ReactRenderer` portals.
 * Must be rendered inside an `<EditorView>`.
 */
export const EditorContent = React.memo(
  forwardRef<HTMLElement, EditorContentProps>(function EditorContent(props, ref) {
    const viewContext = useContext(EditorViewContext)

    if (!viewContext) {
      throw new Error(
        '[tiptap error]: <EditorContent /> must be rendered inside an <EditorView> component.',
      )
    }

    return <EditorContentInner editor={viewContext.editor} forwardedRef={ref} {...props} />
  }),
)
