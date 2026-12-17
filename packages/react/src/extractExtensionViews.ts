import type {
  MarkViewComponentProps,
  NodeViewComponentProps,
} from '@handlewithcare/react-prosemirror'
import type {
  Editor,
  ExtensionAttribute,
  Mark as TiptapMark,
  MarkConfig,
  Node as TiptapNode,
  NodeConfig,
  Storage,
} from '@tiptap/core'
import {
  getExtensionField,
  getMarkType,
  getNodeType,
  getRenderedAttributes,
  splitExtensions,
  updateMarkViewAttributes,
} from '@tiptap/core'
import type { MarkType, NodeType } from '@tiptap/pm/model'
import type { MarkViewConstructor, NodeViewConstructor } from '@tiptap/pm/view'
import type { ComponentType } from 'react'

import { createNativeMarkViewComponent } from './createNativeMarkViewComponent.js'
import {
  createReactMarkViewComponent,
  REACT_MARK_VIEW_SYMBOL,
  type TaggedReactMarkViewRenderer,
} from './ReactMarkViewRenderer.js'
import {
  createReactNodeViewComponent,
  REACT_NODE_VIEW_SYMBOL,
  type TaggedReactNodeViewRenderer,
} from './ReactNodeViewRenderer.js'
import { BUILTIN_TASK_ITEM_NODE_VIEW, createTaskItemNodeViewComponent } from './TaskItemNodeView.js'

export interface ExtractedExtensionViews {
  nodeViewComponents: Record<string, ComponentType<NodeViewComponentProps>>
  nodeViews: Record<string, NodeViewConstructor>
  markViewComponents: Record<string, ComponentType<MarkViewComponentProps>>
  markViews: Record<string, MarkViewConstructor>
}

function createViewContext(
  editor: Editor,
  extension: { name: string; options: any },
  type: NodeType | MarkType,
) {
  return {
    name: extension.name,
    options: extension.options,
    storage: editor.extensionStorage[extension.name as keyof Storage],
    editor,
    type,
  }
}

function extractNodeViews(
  editor: Editor,
  nodeExtensions: TiptapNode[],
  allAttributes: ExtensionAttribute[],
) {
  const nodeViewComponents: Record<string, ComponentType<NodeViewComponentProps>> = {}
  const nodeViews: Record<string, NodeViewConstructor> = {}

  for (const extension of nodeExtensions) {
    if (!getExtensionField(extension, 'addNodeView')) {
      continue
    }

    const context = createViewContext(editor, extension, getNodeType(extension.name, editor.schema))
    const addNodeView = getExtensionField<NodeConfig['addNodeView']>(
      extension,
      'addNodeView',
      context,
    )
    const nodeViewResult = addNodeView?.()

    if (!nodeViewResult) {
      continue
    }

    if (REACT_NODE_VIEW_SYMBOL in nodeViewResult) {
      const { component, options } = (nodeViewResult as TaggedReactNodeViewRenderer)[
        REACT_NODE_VIEW_SYMBOL
      ]
      nodeViewComponents[extension.name] = createReactNodeViewComponent(
        component,
        extension,
        options,
      )
      continue
    }

    if (BUILTIN_TASK_ITEM_NODE_VIEW in nodeViewResult) {
      nodeViewComponents[extension.name] = createTaskItemNodeViewComponent(extension)
      continue
    }

    const extensionAttributes = allAttributes.filter(attribute => attribute.type === extension.name)
    nodeViews[extension.name] = (node, view, getPos, decorations, innerDecorations) =>
      nodeViewResult({
        node,
        view,
        getPos: getPos as () => number,
        decorations,
        innerDecorations,
        editor,
        extension,
        HTMLAttributes: getRenderedAttributes(node, extensionAttributes),
      })
  }

  return { nodeViewComponents, nodeViews }
}

function extractMarkViews(
  editor: Editor,
  markExtensions: TiptapMark[],
  allAttributes: ExtensionAttribute[],
) {
  const markViewComponents: Record<string, ComponentType<MarkViewComponentProps>> = {}
  const markViews: Record<string, MarkViewConstructor> = {}

  for (const extension of markExtensions) {
    if (!getExtensionField(extension, 'addMarkView')) {
      continue
    }

    const context = createViewContext(editor, extension, getMarkType(extension.name, editor.schema))
    const addMarkView = getExtensionField<MarkConfig['addMarkView']>(
      extension,
      'addMarkView',
      context,
    )
    const markViewResult = addMarkView?.()

    if (!markViewResult) {
      continue
    }

    if (REACT_MARK_VIEW_SYMBOL in markViewResult) {
      const { component, options } = (markViewResult as TaggedReactMarkViewRenderer)[
        REACT_MARK_VIEW_SYMBOL
      ]
      markViewComponents[extension.name] = createReactMarkViewComponent(
        component,
        extension,
        options,
      )
      continue
    }

    const extensionAttributes = allAttributes.filter(attribute => attribute.type === extension.name)
    const constructor: MarkViewConstructor = (mark, view, inline) => {
      const renderer = addMarkView?.() ?? markViewResult

      return renderer({
        mark,
        view,
        inline,
        editor,
        extension,
        HTMLAttributes: getRenderedAttributes(mark, extensionAttributes),
        updateAttributes: (attrs: Record<string, any>) => {
          updateMarkViewAttributes(mark, editor, attrs)
        },
      })
    }

    markViewComponents[extension.name] = createNativeMarkViewComponent(constructor, extension.name)
  }

  return { markViewComponents, markViews }
}

export function extractExtensionViews(editor: Editor): ExtractedExtensionViews {
  const { nodeExtensions, markExtensions } = splitExtensions(editor.extensionManager.extensions)
  const allAttributes = editor.extensionManager.attributes

  return {
    ...extractNodeViews(editor, nodeExtensions, allAttributes),
    ...extractMarkViews(editor, markExtensions, allAttributes),
  }
}
