import {
  type MarkViewComponentProps,
  useIgnoreMutation,
  useMergedDOMRefs,
} from '@handlewithcare/react-prosemirror'
import type { MarkView as ProseMirrorMarkView, MarkViewConstructor } from '@tiptap/pm/view'
import type { ComponentType, ElementType, Ref } from 'react'
import React, { forwardRef, memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { useEditorContext } from './Context.js'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

function assignRef(ref: Ref<HTMLElement | null> | undefined, value: HTMLElement | null) {
  if (typeof ref === 'function') {
    ref(value)
  } else if (ref && 'current' in ref) {
    ;(ref as { current: HTMLElement | null }).current = value
  }
}

// Wrap native MarkViewConstructors in a React component to bypass upstream MarkViewConstructorView's
// unattached ref bug in @handlewithcare/react-prosemirror@3.4.1.
export function createNativeMarkViewComponent(
  constructor: MarkViewConstructor,
  displayName: string,
): ComponentType<MarkViewComponentProps> {
  const NativeMarkView = memo(
    forwardRef<HTMLElement, MarkViewComponentProps>(function NativeMarkView(
      { children, markProps, ...domProps },
      ref,
    ) {
      const { mark, inline, contentDOMRef } = markProps
      const { editor } = useEditorContext()
      const wrapperRef = useRef<HTMLElement | null>(null)
      const finalRef = useMergedDOMRefs(ref, wrapperRef)
      const markViewRef = useRef<ProseMirrorMarkView | null>(null)
      const contentDOMRefLatest = useRef(contentDOMRef)
      contentDOMRefLatest.current = contentDOMRef
      const [contentTarget, setContentTarget] = useState<HTMLElement | null>(null)

      useIgnoreMutation((_view, mutation) => {
        return markViewRef.current?.ignoreMutation?.(mutation) ?? false
      })

      useIsomorphicLayoutEffect(() => {
        const wrapper = wrapperRef.current
        if (!wrapper || !editor || editor.isDestroyed) {
          return
        }

        const markView = constructor(mark, editor.view, inline)
        if (!markView?.dom) {
          return
        }

        const target = (markView.contentDOM ?? markView.dom) as HTMLElement
        wrapper.appendChild(markView.dom)
        markViewRef.current = markView
        assignRef(contentDOMRefLatest.current, target)
        setContentTarget(target)

        return () => {
          markViewRef.current = null
          setContentTarget(null)
          assignRef(contentDOMRefLatest.current, null)
          markView.destroy?.()
          if (markView.dom.parentNode === wrapper) {
            wrapper.removeChild(markView.dom)
          }
        }
      }, [editor, inline, mark])

      const Wrapper = (inline ? 'span' : 'div') as ElementType

      return (
        <Wrapper {...domProps} ref={finalRef}>
          {contentTarget
            ? createPortal(children, contentTarget)
            : typeof document === 'undefined'
              ? children
              : null}
        </Wrapper>
      )
    }),
  )

  NativeMarkView.displayName = `NativeMarkView(${displayName})`

  return NativeMarkView
}
