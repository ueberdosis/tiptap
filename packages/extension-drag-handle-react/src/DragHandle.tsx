import {
  type DragHandlePluginProps,
  type NestedOptions,
  defaultComputePositionConfig,
  DragHandlePlugin,
  dragHandlePluginDefaultKey,
  normalizeNestedOptions,
} from '@tiptap/extension-drag-handle'
import type { Node as PMNode } from '@tiptap/pm/model'
import { type Editor, useEditorContext } from '@tiptap/react'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>

export type DragHandleProps = Optional<
  Omit<Optional<DragHandlePluginProps, 'pluginKey'>, 'element' | 'nestedOptions'>,
  'editor'
> & {
  className?: string
  onNodeChange?: (data: { node: PMNode | null; editor: Editor; pos: number }) => void
  children: ReactNode

  /**
   * Enable drag handles for nested content (list items, blockquotes, etc.).
   *
   * When enabled, the drag handle will appear for nested blocks, not just
   * top-level blocks. A rule-based scoring system determines which node
   * to target based on cursor position and configured rules.
   *
   * @default false
   *
   * @example
   * // Simple enable with sensible defaults
   * <DragHandle editor={editor} nested>
   *   <GripIcon />
   * </DragHandle>
   *
   * @example
   * // With custom configuration
   * <DragHandle
   *   editor={editor}
   *   nested={{
   *     edgeDetection: 'left',
   *     allowedContainers: ['bulletList', 'orderedList'],
   *   }}
   * >
   *   <GripIcon />
   * </DragHandle>
   *
   * @example
   * // With custom rules
   * <DragHandle
   *   editor={editor}
   *   nested={{
   *     rules: [{
   *       id: 'excludeCodeBlocks',
   *       evaluate: ({ node }) => node.type.name === 'codeBlock' ? 1000 : 0,
   *     }],
   *   }}
   * >
   *   <GripIcon />
   * </DragHandle>
   */
  nested?: boolean | NestedOptions
}

export const DragHandle = (props: DragHandleProps) => {
  const {
    className = 'drag-handle',
    children,
    editor: editorProp,
    pluginKey = dragHandlePluginDefaultKey,
    onNodeChange,
    onElementDragStart,
    onElementDragEnd,
    getReferencedVirtualElement,
    computePositionConfig = defaultComputePositionConfig,
    nested = false,
  } = props
  const { editor: contextEditor } = useEditorContext()
  const editor = editorProp ?? contextEditor
  const elementRef = useRef<HTMLDivElement | null>(null)
  // Keep SSR and initial hydration portal-free, then render the portal after mount.
  const [isMounted, setIsMounted] = useState(false)

  const getOrCreateElement = () => {
    if (!elementRef.current && typeof document !== 'undefined') {
      elementRef.current = document.createElement('div')
    }
    return elementRef.current
  }

  useEffect(() => {
    getOrCreateElement()
    setIsMounted(true)
  }, [])

  // Keep callbacks in a ref so an unstable identity can't re-register the plugin.
  const callbacks = {
    onNodeChange,
    onElementDragStart,
    onElementDragEnd,
    getReferencedVirtualElement,
  }
  const callbacksRef = useRef(callbacks)
  callbacksRef.current = callbacks

  // oxlint-disable-next-line react-hooks/exhaustive-deps
  const nestedOptions = useMemo(() => normalizeNestedOptions(nested), [JSON.stringify(nested)])

  useEffect(() => {
    const element = getOrCreateElement()
    if (!element) {
      return
    }

    element.className = className
  }, [className])

  useEffect(() => {
    if (typeof document === 'undefined') {
      return
    }

    if (!editor || editor.isDestroyed) {
      return
    }

    const element = getOrCreateElement()
    if (!element) {
      return
    }

    element.style.visibility = 'hidden'
    element.style.position = 'absolute'
    element.dataset.dragging = 'false'

    const { plugin, unbind } = DragHandlePlugin({
      editor,
      element,
      pluginKey,
      computePositionConfig: {
        ...defaultComputePositionConfig,
        ...computePositionConfig,
      },
      onElementDragStart: event => callbacksRef.current.onElementDragStart?.(event),
      onElementDragEnd: event => callbacksRef.current.onElementDragEnd?.(event),
      onNodeChange: data => callbacksRef.current.onNodeChange?.(data),
      getReferencedVirtualElement: () =>
        callbacksRef.current.getReferencedVirtualElement?.() ?? null,
      nestedOptions,
    })

    editor.registerPlugin(plugin)

    return () => {
      if (!editor.isDestroyed) {
        editor.unregisterPlugin(pluginKey)
      }
      unbind()
    }
  }, [editor, pluginKey, computePositionConfig, nestedOptions])

  if (!isMounted || !elementRef.current) {
    return null
  }

  return createPortal(children, elementRef.current)
}
