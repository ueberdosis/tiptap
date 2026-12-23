import type { MarkViewComponentProps } from '@handlewithcare/react-prosemirror'
import { useIgnoreMutation } from '@handlewithcare/react-prosemirror'
import type {
  Mark as TiptapMark,
  MarkViewProps,
  MarkViewRenderer,
  MarkViewRendererOptions,
} from '@tiptap/core'
import { getRenderedAttributes, MarkView, updateMarkViewAttributes } from '@tiptap/core'
import type { MarkView as ProseMirrorMarkView } from '@tiptap/pm/view'
import type { ComponentType, ElementType, ReactNode } from 'react'
import React, { forwardRef, memo, useCallback, useMemo } from 'react'

import { useEditorContext } from './Context.js'
import { htmlAttrsToReactProps } from './htmlAttrsToReactProps.js'

export const REACT_MARK_VIEW_SYMBOL = Symbol.for('tiptap.reactMarkView')

export interface MarkViewContextProps {
  markViewContentRef?: (element: HTMLElement | null) => void
  markViewContentChildren?: ReactNode
}

export const ReactMarkViewContext = React.createContext<MarkViewContextProps>({
  markViewContentRef: () => {
    // no-op
  },
  markViewContentChildren: undefined,
})

export type MarkViewContentProps<T extends keyof React.JSX.IntrinsicElements = 'span'> = {
  as?: T
} & Omit<React.ComponentProps<T>, 'as'>

export const MarkViewContent = <T extends keyof React.JSX.IntrinsicElements = 'span'>(
  props: MarkViewContentProps<T>,
) => {
  const { as: Tag = 'span', ...rest } = props
  const { markViewContentRef, markViewContentChildren } = React.useContext(ReactMarkViewContext)

  return (
    // @ts-ignore
    <Tag {...rest} ref={markViewContentRef} data-mark-view-content="">
      {markViewContentChildren}
    </Tag>
  )
}

export interface ReactMarkViewRendererOptions extends MarkViewRendererOptions {
  /**
   * The tag name of the element wrapping the React component.
   */
  as?: string
  className?: string
  attrs?: Record<string, string>
}

export interface ReactMarkViewMetadata {
  component: ComponentType<MarkViewProps>
  options?: Partial<ReactMarkViewRendererOptions>
}

export type TaggedReactMarkViewRenderer = MarkViewRenderer & {
  [REACT_MARK_VIEW_SYMBOL]: ReactMarkViewMetadata
}

class TiptapMarkViewBridge extends MarkView<
  ComponentType<MarkViewProps>,
  ReactMarkViewRendererOptions
> {
  private readonly _dom: HTMLElement
  private readonly _contentDOM: HTMLElement | null

  constructor(
    component: ComponentType<MarkViewProps>,
    props: MarkViewProps,
    dom: HTMLElement,
    contentDOM: HTMLElement | null,
    options?: Partial<ReactMarkViewRendererOptions>,
  ) {
    super(component, props, options)
    this._dom = dom
    this._contentDOM = contentDOM
  }

  get dom(): HTMLElement {
    return this._dom
  }

  get contentDOM(): HTMLElement | null {
    return this._contentDOM
  }
}

export function createReactMarkViewComponent(
  WrappedComponent: ComponentType<MarkViewProps>,
  extension: TiptapMark,
  options?: Partial<ReactMarkViewRendererOptions>,
): ComponentType<MarkViewComponentProps> {
  const TiptapMarkView = memo(
    forwardRef<HTMLElement, MarkViewComponentProps>(function TiptapMarkView(
      { children, markProps },
      ref,
    ) {
      const { mark, inline, contentDOMRef } = markProps
      const { editor } = useEditorContext()

      const htmlAttributes = useMemo(() => {
        if (!editor) {
          return {}
        }
        const extensionAttributes = editor.extensionManager.attributes.filter(
          attribute => attribute.type === extension.name,
        )
        return getRenderedAttributes(mark, extensionAttributes)
      }, [editor, mark])

      const updateAttributes = useCallback(
        (attrs: Record<string, any> = {}) => {
          if (!editor) {
            return
          }
          updateMarkViewAttributes(mark, editor, attrs)
        },
        [editor, mark],
      )

      useIgnoreMutation(function handleIgnoreMutation(_view, mutation) {
        if (!editor || !(this.dom instanceof HTMLElement)) {
          return false
        }

        const bridge = new TiptapMarkViewBridge(
          WrappedComponent,
          {
            mark,
            view: editor.view,
            inline,
            editor,
            extension,
            HTMLAttributes: htmlAttributes,
            updateAttributes,
          },
          this.dom,
          this.contentDOM ?? null,
          options,
        )

        return bridge.ignoreMutation(mutation)
      })

      const markViewContentChildren = useMemo(
        () => (
          <span ref={contentDOMRef} data-mark-view-content-react="">
            {children}
          </span>
        ),
        [children, contentDOMRef],
      )

      const contextValue = useMemo<MarkViewContextProps>(
        () => ({
          markViewContentChildren,
          markViewContentRef: () => {
            // Managed by React ProseMirror's contentDOMRef.
          },
        }),
        [markViewContentChildren],
      )

      const { extraClassName, extraStyle, htmlProps } = useMemo(() => {
        if (!options?.attrs) {
          return { extraClassName: undefined, extraStyle: undefined, htmlProps: undefined }
        }
        const {
          className: attrClassName,
          style: attrStyle,
          ...restHtmlProps
        } = htmlAttrsToReactProps(options.attrs)

        return {
          extraClassName: attrClassName as string | undefined,
          extraStyle: attrStyle as React.CSSProperties | undefined,
          htmlProps: restHtmlProps,
        }
      }, [])

      if (!editor) {
        return null
      }

      const OuterTag = (options?.as ?? 'span') as ElementType
      const finalClassName = [
        'react-renderer',
        `mark-${mark.type.name}`,
        options?.className,
        extraClassName,
      ]
        .filter(Boolean)
        .join(' ')

      return (
        <ReactMarkViewContext.Provider value={contextValue}>
          <OuterTag {...htmlProps} ref={ref} className={finalClassName} style={extraStyle}>
            <WrappedComponent
              mark={mark}
              view={editor.view}
              inline={inline}
              editor={editor}
              extension={extension}
              HTMLAttributes={htmlAttributes}
              updateAttributes={updateAttributes}
            />
          </OuterTag>
        </ReactMarkViewContext.Provider>
      )
    }),
  )

  TiptapMarkView.displayName = `ReactMarkView(${WrappedComponent.displayName || WrappedComponent.name || extension.name})`

  return TiptapMarkView
}

/**
 * Create a React mark view renderer for use in an extension's `addMarkView()`.
 */
export function ReactMarkViewRenderer(
  component: ComponentType<MarkViewProps>,
  options: Partial<ReactMarkViewRendererOptions> = {},
): MarkViewRenderer {
  const renderer: MarkViewRenderer = () => {
    const dom =
      typeof document !== 'undefined' ? document.createElement('span') : ({} as HTMLElement)
    const contentDOM =
      typeof document !== 'undefined' ? document.createElement('span') : ({} as HTMLElement)

    if (typeof dom.appendChild === 'function') {
      dom.appendChild(contentDOM)
    }

    return {
      dom,
      contentDOM,
    } as unknown as ProseMirrorMarkView
  }

  ;(renderer as TaggedReactMarkViewRenderer)[REACT_MARK_VIEW_SYMBOL] = {
    component,
    options,
  }

  return renderer
}
