import type { Editor } from '@tiptap/core'
import { isNodeEmpty } from '@tiptap/core'
import type { Node as PMNode, ResolvedPos } from '@tiptap/pm/model'
import type { Selection } from '@tiptap/pm/state'
import type { Decoration } from '@tiptap/pm/view'
import { DecorationSet } from '@tiptap/pm/view'

import type { PlaceholderOptions } from '../types.js'
import { createPlaceholderDecoration } from './createPlaceholderDecoration.js'

function resolveEmptyNodeClass(
  emptyNodeClass: PlaceholderOptions['emptyNodeClass'],
  props: { editor: Editor; node: PMNode; pos: number; hasAnchor: boolean },
): string {
  return typeof emptyNodeClass === 'function' ? emptyNodeClass(props) : emptyNodeClass
}

/**
 * Scans a document range for empty textblocks that should receive placeholder
 * decorations. Used by the slow path and incremental state updates.
 */
export function scanRangeForDecorations({
  editor,
  options,
  dataAttribute,
  doc,
  selection,
  from,
  to,
}: {
  editor: Editor
  options: PlaceholderOptions
  dataAttribute: string
  doc: PMNode
  selection: Selection
  from: number
  to: number
}): Decoration[] {
  const { anchor } = selection
  const decorations: Decoration[] = []
  const isEmptyDoc = editor.isEmpty

  doc.nodesBetween(from, to, (node, pos) => {
    const hasAnchor = anchor >= pos && anchor <= pos + node.nodeSize
    const isEmpty = !node.isLeaf && isNodeEmpty(node)

    if (!node.type.isTextblock) {
      return options.includeChildren
    }

    if ((hasAnchor || !options.showOnlyCurrent) && isEmpty) {
      decorations.push(
        createPlaceholderDecoration({
          editor,
          isEmptyDoc,
          dataAttribute,
          hasAnchor,
          placeholder: options.placeholder,
          classes: {
            emptyEditor: options.emptyEditorClass,
            emptyNode: resolveEmptyNodeClass(options.emptyNodeClass, {
              editor,
              node,
              pos,
              hasAnchor,
            }),
          },
          node,
          pos,
        }),
      )
    }

    return options.includeChildren
  })

  return decorations
}

function resolveCurrentBlock(resolved: ResolvedPos, includeChildren: boolean) {
  // AllSelection starts before the first block.
  if (resolved.depth === 0) {
    return { node: resolved.nodeAfter, nodeStart: resolved.pos }
  }

  const depth = includeChildren ? resolved.depth : 1
  return { node: resolved.node(depth), nodeStart: resolved.before(depth) }
}

/**
 * Builds the placeholder decorations for the current document state.
 * @param options.editor - The editor instance.
 * @param options.options - The resolved placeholder options.
 * @param options.dataAttribute - The prepared `data-*` attribute name.
 * @param options.doc - The current document node.
 * @param options.selection - The current selection.
 * @returns A decoration set, or `null` when no placeholders should be shown.
 */
export function buildPlaceholderDecorations({
  editor,
  options,
  dataAttribute,
  doc,
  selection,
}: {
  editor: Editor
  options: PlaceholderOptions
  dataAttribute: string
  doc: PMNode
  selection: Selection
}): DecorationSet | null {
  const active = editor.isEditable || !options.showOnlyWhenEditable

  if (!active) {
    return null
  }

  const { anchor } = selection
  const decorations: Decoration[] = []
  const isEmptyDoc = editor.isEmpty

  const resolved = doc.resolve(anchor)
  const atBoundary = options.includeChildren && !resolved.parent.isTextblock

  if (options.showOnlyCurrent && !atBoundary) {
    const { node, nodeStart } = resolveCurrentBlock(resolved, options.includeChildren)

    if (node && node.type.isTextblock && isNodeEmpty(node)) {
      const hasAnchor = anchor >= nodeStart && anchor <= nodeStart + node.nodeSize

      decorations.push(
        createPlaceholderDecoration({
          editor,
          isEmptyDoc,
          dataAttribute,
          hasAnchor,
          placeholder: options.placeholder,
          classes: {
            emptyEditor: options.emptyEditorClass,
            emptyNode: resolveEmptyNodeClass(options.emptyNodeClass, {
              editor,
              node,
              pos: nodeStart,
              hasAnchor,
            }),
          },
          node,
          pos: nodeStart,
        }),
      )
    }
  } else {
    decorations.push(
      ...scanRangeForDecorations({
        editor,
        options,
        dataAttribute,
        doc,
        selection,
        // Both neighbors can touch the anchor at a block boundary.
        from: options.showOnlyCurrent ? Math.max(0, anchor - 1) : 0,
        to: options.showOnlyCurrent ? Math.min(doc.content.size, anchor + 1) : doc.content.size,
      }),
    )
  }

  return DecorationSet.create(doc, decorations)
}
