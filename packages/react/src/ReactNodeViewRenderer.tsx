import type { NodeViewComponentProps } from '@handlewithcare/react-prosemirror'
import {
  useEditorEventCallback as useProseMirrorEditorEventCallback,
  useEditorStateSelector,
  useIgnoreMutation,
  useIsNodeSelected,
  useMergedDOMRefs,
  useStopEvent,
} from '@handlewithcare/react-prosemirror'
import type {
  DecorationWithType,
  Editor,
  Node as TiptapNode,
  NodeViewRenderer,
  NodeViewRendererOptions,
  NodeViewRendererProps,
} from '@tiptap/core'
import { getRenderedAttributes, NodeView } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { Decoration, DecorationSource, NodeView as ProseMirrorNodeView } from '@tiptap/pm/view'
import type { ComponentType, CSSProperties, ElementType, MutableRefObject } from 'react'
import React, {
  forwardRef,
  memo,
  useCallback,
  useMemo,
  useRef,
  version as reactVersion,
} from 'react'

import { useEditorContext } from './Context.js'
import { htmlAttrsToReactProps } from './htmlAttrsToReactProps.js'
import { getTextSelectionAncestorPositions } from './lib/utils/getTextSelectionAncestorPositions.js'
import type { ReactNodeViewProps } from './types.js'
import { ReactNodeViewContext } from './useReactNodeView.js'

export const REACT_NODE_VIEW_SYMBOL = Symbol.for('tiptap.reactNodeView')

export interface ReactNodeViewRendererOptions extends NodeViewRendererOptions {
  /**
   * @deprecated Read `selectionInside` from the node view props instead.
   */
  selectedOnTextSelection?: boolean
  /**
   * The tag name of the element wrapping the React component.
   */
  as?: string
  /**
   * The class name of the element wrapping the React component.
   */
  className?: string
  /**
   * Attributes applied to the outer element wrapping the React component.
   */
  attrs?:
    | Record<string, string>
    | ((props: { node: PMNode; HTMLAttributes: Record<string, any> }) => Record<string, string>)
}

export interface ReactNodeViewMetadata<T = HTMLElement> {
  component: ComponentType<ReactNodeViewProps<T>>
  options?: Partial<ReactNodeViewRendererOptions>
}

export type TaggedReactNodeViewRenderer<T = HTMLElement> = NodeViewRenderer & {
  [REACT_NODE_VIEW_SYMBOL]: ReactNodeViewMetadata<T>
}

class TiptapNodeViewBridge extends NodeView<any, Editor, ReactNodeViewRendererOptions> {
  private readonly _dom: HTMLElement
  private readonly _contentDOM: HTMLElement | null
  private readonly isDraggingRef?: MutableRefObject<boolean>

  constructor(
    component: any,
    props: NodeViewRendererProps,
    dom: HTMLElement,
    contentDOM: HTMLElement | null,
    options?: Partial<ReactNodeViewRendererOptions>,
    isDraggingRef?: MutableRefObject<boolean>,
  ) {
    super(component, props, options)
    this._dom = dom
    this._contentDOM = contentDOM
    this.isDraggingRef = isDraggingRef
  }

  get dom(): HTMLElement {
    return this._dom
  }

  get contentDOM(): HTMLElement | null {
    return this._contentDOM
  }

  // Forward drag state to the shared ref so document mouseup/drop/dragend listeners reset it.
  override get isDragging(): boolean {
    return this.isDraggingRef?.current ?? false
  }

  override set isDragging(value: boolean) {
    if (this.isDraggingRef) {
      this.isDraggingRef.current = value
    }
  }
}

const IS_REACT_19_PLUS = Number.parseInt(reactVersion.split('.')[0], 10) >= 19
const FORWARD_REF_TAGS = new Set(['react.forward_ref', 'Symbol(react.forward_ref)'])
const MEMO_TAGS = new Set(['react.memo', 'Symbol(react.memo)'])

function getReactTypeTag(component: any): string | undefined {
  const symbol = component?.$$typeof
  return symbol?.description ?? symbol?.toString?.()
}

function canAcceptRef(component: any): boolean {
  if (IS_REACT_19_PLUS || component?.prototype?.isReactComponent) {
    return true
  }

  const tag = getReactTypeTag(component)
  if (tag && FORWARD_REF_TAGS.has(tag)) {
    return true
  }

  return Boolean(tag && MEMO_TAGS.has(tag) && canAcceptRef(component.type))
}

interface NodeViewBridgeInput {
  component: ComponentType<any>
  editor: Editor
  extension: TiptapNode
  node: PMNode
  getPos: () => number | undefined
  decorations: readonly Decoration[]
  innerDecorations: DecorationSource
  htmlAttributes: Record<string, any>
  options?: Partial<ReactNodeViewRendererOptions>
}

function createBridge(
  input: NodeViewBridgeInput,
  dom: HTMLElement,
  contentDOM: HTMLElement | null,
  isDraggingRef?: MutableRefObject<boolean>,
): TiptapNodeViewBridge {
  return new TiptapNodeViewBridge(
    input.component,
    {
      extension: input.extension,
      decorations: input.decorations,
      editor: input.editor,
      getPos: input.getPos,
      HTMLAttributes: input.htmlAttributes,
      innerDecorations: input.innerDecorations,
      node: input.node,
      view: input.editor.view,
    },
    dom,
    contentDOM,
    input.options,
    isDraggingRef,
  )
}

function resolveOuterAttrs(
  attrs: ReactNodeViewRendererOptions['attrs'],
  node: PMNode,
  htmlAttributes: Record<string, any>,
): {
  extraClassName?: string
  extraStyle?: CSSProperties
  htmlProps?: Record<string, any>
} {
  if (!attrs) {
    return {}
  }

  const resolvedAttrs =
    typeof attrs === 'function' ? attrs({ node, HTMLAttributes: htmlAttributes }) : attrs
  const { className, style, ...htmlProps } = htmlAttrsToReactProps(resolvedAttrs)

  return {
    extraClassName: className as string | undefined,
    extraStyle: style as CSSProperties | undefined,
    htmlProps,
  }
}

function useSyncedExtension(editor: Editor | null, extension: TiptapNode): TiptapNode {
  return useMemo(() => {
    if (!editor) {
      return extension
    }
    const name = extension.name as keyof typeof editor.storage
    return new Proxy(extension, {
      get: (target, prop, receiver) =>
        prop === 'storage' ? (editor.storage[name] ?? {}) : Reflect.get(target, prop, receiver),
    })
  }, [editor, extension])
}

function useNodeViewEvents(
  editor: Editor | null,
  bridgeInput: Omit<NodeViewBridgeInput, 'editor'>,
  innerRef: MutableRefObject<HTMLElement | null>,
) {
  const isDraggingRef = useRef(false)

  useStopEvent(function handleStopEvent(_view, event) {
    if (!editor || !(this.dom instanceof HTMLElement)) {
      return false
    }
    const bridge = createBridge(
      { ...bridgeInput, editor },
      this.dom,
      this.contentDOM ?? null,
      isDraggingRef,
    )
    return bridge.stopEvent(event) ?? false
  })

  useIgnoreMutation(function handleIgnoreMutation(_view, mutation) {
    if (!editor || !(this.dom instanceof HTMLElement)) {
      return false
    }
    const bridge = createBridge({ ...bridgeInput, editor }, this.dom, this.contentDOM ?? null)
    return bridge.ignoreMutation(mutation) ?? false
  })

  const onDragStart = useProseMirrorEditorEventCallback((_view, event: DragEvent) => {
    if (!editor) {
      return
    }
    const dom = innerRef.current as (HTMLElement & { pmViewDesc?: any }) | null
    if (!dom) {
      return
    }
    const viewDesc = dom.pmViewDesc
    const targetDom = viewDesc?.dom instanceof HTMLElement ? viewDesc.dom : dom
    const bridge = createBridge({ ...bridgeInput, editor }, targetDom, viewDesc?.contentDOM ?? null)
    bridge.onDragStart(event)
  })

  return { onDragStart }
}

function useNodeViewActions(
  editor: Editor | null,
  bridgeInput: Omit<NodeViewBridgeInput, 'editor'>,
  innerRef: MutableRefObject<HTMLElement | null>,
) {
  const createActionBridge = () => {
    if (!editor) {
      return null
    }
    const dom = innerRef.current ?? (editor.view.dom as HTMLElement)
    return createBridge({ ...bridgeInput, editor }, dom, null)
  }

  const updateAttributes = useProseMirrorEditorEventCallback(
    (_view, attributes: Record<string, any> = {}) => {
      createActionBridge()?.updateAttributes(attributes)
    },
  )

  const deleteNode = useProseMirrorEditorEventCallback(() => {
    createActionBridge()?.deleteNode()
  })

  return { updateAttributes, deleteNode }
}

function useNodeViewSelectionState(
  node: PMNode,
  safeGetPos: () => number | undefined,
  options?: Partial<ReactNodeViewRendererOptions>,
) {
  const nodeSelected = useIsNodeSelected()

  const selectionInside = useEditorStateSelector(state => {
    if (node.isLeaf) {
      return false
    }
    const pos = safeGetPos()
    return (
      typeof pos === 'number' && getTextSelectionAncestorPositions(state.selection).includes(pos)
    )
  })

  const trackedPos = useEditorStateSelector(() =>
    options?.trackNodeViewPosition ? safeGetPos() : undefined,
  )

  const exposedGetPos = useCallback(() => {
    void trackedPos
    return safeGetPos()
  }, [safeGetPos, trackedPos])
  const selected = nodeSelected || (options?.selectedOnTextSelection === true && selectionInside)

  return { selected, selectionInside, exposedGetPos }
}

function useNodeViewHTMLAttributes(editor: Editor | null, extensionName: string, node: PMNode) {
  return useMemo(() => {
    if (!editor) {
      return {}
    }
    const extensionAttributes = editor.extensionManager.attributes.filter(
      attribute => attribute.type === extensionName,
    )
    return getRenderedAttributes(node, extensionAttributes)
  }, [editor, extensionName, node])
}

function buildNodeViewClassName(parts: Array<string | false | undefined>): string {
  const classes = new Set<string>()

  for (const part of parts) {
    if (!part) {
      continue
    }
    for (const token of part.split(/\s+/)) {
      if (token) {
        classes.add(token)
      }
    }
  }

  return Array.from(classes).join(' ')
}

function useNodeViewContextValue(
  node: PMNode,
  contentDOMRef: NodeViewComponentProps['nodeProps']['contentDOMRef'],
  children: React.ReactNode,
  onDragStart: (event: DragEvent) => void,
  contentDOMElementTag?: string,
) {
  const InnerTag = (contentDOMElementTag ?? (node.type.isInline ? 'span' : 'div')) as ElementType

  const nodeViewContentChildren = useMemo(
    () =>
      node.isLeaf ? null : (
        <InnerTag
          ref={contentDOMRef}
          data-node-view-content-react=""
          style={{ whiteSpace: 'inherit' }}
        >
          {children}
        </InnerTag>
      ),
    [InnerTag, children, contentDOMRef, node.isLeaf],
  )

  return useMemo(
    () => ({
      onDragStart,
      nodeViewContentChildren,
      nodeViewContentRef: () => {},
    }),
    [nodeViewContentChildren, onDragStart],
  )
}

function useSafeGetPos(getPos: () => number): () => number | undefined {
  return useCallback(() => {
    try {
      return getPos()
    } catch {
      return undefined
    }
  }, [getPos])
}

function resolveNodeTag(overrideTag: string | undefined, isInline: boolean): ElementType {
  return (overrideTag ?? (isInline ? 'span' : 'div')) as ElementType
}

function mergeStyles(base?: CSSProperties, extra?: CSSProperties): CSSProperties | undefined {
  if (!base && !extra) {
    return undefined
  }
  return { ...base, ...extra }
}

export function createReactNodeViewComponent<T = HTMLElement>(
  WrappedComponent: ComponentType<ReactNodeViewProps<T>>,
  extension: TiptapNode,
  options?: Partial<ReactNodeViewRendererOptions>,
): ComponentType<NodeViewComponentProps> {
  const acceptsRef = canAcceptRef(WrappedComponent)

  const TiptapNodeView = memo(
    forwardRef<HTMLElement, NodeViewComponentProps>(function TiptapNodeView(
      { children, nodeProps, ...domProps },
      ref,
    ) {
      const { node, getPos, decorations, innerDecorations, contentDOMRef } = nodeProps
      const { editor } = useEditorContext()
      const innerRef = useRef<HTMLElement | null>(null)
      const componentRef = useRef<T | null>(null)
      const finalRef = useMergedDOMRefs(ref, innerRef)
      const safeGetPos = useSafeGetPos(getPos)

      const { selected, selectionInside, exposedGetPos } = useNodeViewSelectionState(
        node,
        safeGetPos,
        options,
      )
      const extensionWithSyncedStorage = useSyncedExtension(editor, extension)
      const htmlAttributes = useNodeViewHTMLAttributes(editor, extension.name, node)

      const bridgeInput = {
        component: WrappedComponent,
        extension,
        node,
        getPos: safeGetPos,
        decorations,
        innerDecorations,
        htmlAttributes,
        options,
      }

      const { onDragStart } = useNodeViewEvents(editor, bridgeInput, innerRef)
      const { updateAttributes, deleteNode } = useNodeViewActions(editor, bridgeInput, innerRef)
      const nodeViewContext = useNodeViewContextValue(
        node,
        contentDOMRef,
        children,
        onDragStart,
        options?.contentDOMElementTag,
      )

      const { extraClassName, extraStyle, htmlProps } = useMemo(
        () => resolveOuterAttrs(options?.attrs, node, htmlAttributes),
        [htmlAttributes, node],
      )

      if (!editor) {
        return null
      }

      const OuterTag = resolveNodeTag(options?.as, node.type.isInline)
      const finalClassName = buildNodeViewClassName([
        'react-renderer',
        `node-${node.type.name}`,
        domProps.className,
        options?.className,
        extraClassName,
        selected && 'ProseMirror-selectednode',
      ])

      const wrappedProps: Record<string, any> = {
        editor,
        node,
        decorations: decorations as readonly DecorationWithType[],
        innerDecorations,
        view: editor.view,
        selected,
        selectionInside,
        extension: extensionWithSyncedStorage,
        HTMLAttributes: htmlAttributes,
        getPos: exposedGetPos,
        updateAttributes,
        deleteNode,
      }

      if (acceptsRef) {
        wrappedProps.ref = componentRef
      }

      return (
        <ReactNodeViewContext.Provider value={nodeViewContext}>
          <OuterTag
            {...domProps}
            {...htmlProps}
            ref={finalRef}
            className={finalClassName}
            style={mergeStyles(domProps.style, extraStyle)}
          >
            <WrappedComponent {...(wrappedProps as ReactNodeViewProps<T>)} />
          </OuterTag>
        </ReactNodeViewContext.Provider>
      )
    }),
  )

  TiptapNodeView.displayName = `ReactNodeView(${WrappedComponent.displayName || WrappedComponent.name || extension.name})`

  return TiptapNodeView
}

/**
 * Create a React node view renderer for use in an extension's `addNodeView()`.
 */
export function ReactNodeViewRenderer<T = HTMLElement>(
  component: ComponentType<ReactNodeViewProps<T>>,
  options?: Partial<ReactNodeViewRendererOptions>,
): NodeViewRenderer {
  const renderer: NodeViewRenderer = () => {
    // Fallback when invoked outside <EditorView> (for example, before mounting).
    const placeholder =
      typeof document !== 'undefined' ? document.createElement('span') : ({} as HTMLElement)

    return {
      dom: placeholder,
      contentDOM: null,
      update: () => false,
      destroy: () => {},
      selectNode: () => {},
      deselectNode: () => {},
      stopEvent: () => false,
      ignoreMutation: () => true,
    } as unknown as ProseMirrorNodeView
  }

  ;(renderer as TaggedReactNodeViewRenderer<T>)[REACT_NODE_VIEW_SYMBOL] = {
    component,
    options,
  }

  return renderer
}
