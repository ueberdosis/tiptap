import type { NodeViewComponentProps } from '@handlewithcare/react-prosemirror'
import type { Editor, Node as TiptapNode } from '@tiptap/core'
import { getRenderedAttributes } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { ComponentType, CSSProperties } from 'react'
import React, { forwardRef, memo, useCallback, useEffect, useMemo, useState } from 'react'

import { useEditorContext } from './Context.js'
import { htmlAttrsToReactProps } from './htmlAttrsToReactProps.js'
import { useEditorState } from './useEditorState.js'

export const BUILTIN_TASK_ITEM_NODE_VIEW = Symbol.for('tiptap.builtinTaskItemNodeView')

const VISUALLY_HIDDEN_STYLE: CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
}

function assignStringAttrs(target: Record<string, string>, source: Record<string, unknown>) {
  for (const [key, value] of Object.entries(source)) {
    if (value !== null && value !== undefined) {
      target[key] = String(value)
    }
  }
}

function useTaskItemAttributes(editor: Editor | null, extension: TiptapNode, node: PMNode) {
  const staticHTMLAttributes = extension.options?.HTMLAttributes

  return useMemo(() => {
    const attrs: Record<string, string> = {}

    if (staticHTMLAttributes) {
      assignStringAttrs(attrs, staticHTMLAttributes)
    }

    if (editor) {
      const extensionAttributes = editor.extensionManager.attributes.filter(
        attribute => attribute.type === extension.name,
      )
      assignStringAttrs(attrs, getRenderedAttributes(node, extensionAttributes))
    }

    return htmlAttrsToReactProps(attrs)
  }, [editor, extension.name, node, staticHTMLAttributes])
}

function useTaskItemCheckbox(
  editor: Editor | null,
  extension: TiptapNode,
  node: PMNode,
  getPos: () => number,
) {
  const attrChecked = Boolean(node.attrs.checked)
  const isEditable = useEditorState({
    editor,
    selector: ({ editor: current }) => current?.isEditable ?? false,
  })
  const [readOnlyState, setReadOnlyState] = useState<{ node: PMNode; checked: boolean } | null>(
    null,
  )
  const checked = !isEditable && readOnlyState?.node === node ? readOnlyState.checked : attrChecked

  useEffect(() => {
    setReadOnlyState(null)
  }, [isEditable])

  const onChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!editor) {
        return
      }

      const nextChecked = event.target.checked

      if (!editor.isEditable) {
        if (extension.options?.onReadOnlyChecked?.(node, nextChecked)) {
          setReadOnlyState({ node, checked: nextChecked })
        }
        return
      }

      editor
        .chain()
        .focus(undefined, { scrollIntoView: false })
        .command(({ tr }) => {
          const position = getPos()
          if (typeof position !== 'number') {
            return false
          }
          tr.setNodeAttribute(position, 'checked', nextChecked)
          return true
        })
        .run()
    },
    [editor, extension.options, getPos, node],
  )

  return { checked, onChange }
}

export function createTaskItemNodeViewComponent(
  extension: TiptapNode,
): ComponentType<NodeViewComponentProps> {
  const TaskItemNodeView = memo(
    forwardRef<HTMLElement, NodeViewComponentProps>(function TaskItemNodeView(
      { children, nodeProps, ...domProps },
      ref,
    ) {
      const { node, getPos, contentDOMRef } = nodeProps
      const { editor } = useEditorContext()
      const { checked, onChange } = useTaskItemCheckbox(editor, extension, node, getPos)
      const renderedProps = useTaskItemAttributes(editor, extension, node)

      const label =
        extension.options?.a11y?.checkboxLabel?.(node, checked) ||
        `Task item checkbox for ${node.textContent || 'empty task item'}`

      const { className: attrClassName, style: attrStyle, ...restHtmlProps } = renderedProps
      const className = [domProps.className, attrClassName].filter(Boolean).join(' ') || undefined
      const style = domProps.style || attrStyle ? { ...domProps.style, ...attrStyle } : undefined

      return (
        <li
          {...domProps}
          {...restHtmlProps}
          ref={ref as React.Ref<HTMLLIElement>}
          data-checked={String(checked)}
          className={className}
          style={style}
        >
          <label contentEditable={false}>
            <input
              type="checkbox"
              checked={checked}
              aria-label={label}
              onMouseDown={event => event.preventDefault()}
              onChange={onChange}
            />
            <span style={VISUALLY_HIDDEN_STYLE}>{label}</span>
          </label>
          <div ref={contentDOMRef as React.Ref<HTMLDivElement>}>{children}</div>
        </li>
      )
    }),
  )

  TaskItemNodeView.displayName = `TaskItemNodeView(${extension.name})`

  return TaskItemNodeView
}
