import { type ComputePositionConfig, type VirtualElement, computePosition } from '@floating-ui/dom'
import { type Editor, isFirefox } from '@tiptap/core'
import { isChangeOrigin } from '@tiptap/extension-collaboration'
import type { Node as PMNode } from '@tiptap/pm/model'
import { type EditorState, type Transaction, Plugin, PluginKey } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import {
  absolutePositionToRelativePosition,
  relativePositionToAbsolutePosition,
  ySyncPluginKey,
} from '@tiptap/y-tiptap'
import type { RelativePosition } from '@tiptap/y-tiptap'

import { dragHandler } from './helpers/dragHandler.js'
import { findElementNextToCoords } from './helpers/findNextElementFromCursor.js'
import { getOuterNode, getOuterNodePos } from './helpers/getOuterNode.js'
import {
  createDroppedNodeRangeSelection,
  getActiveDragRange,
  mapPendingRestoreAnchor,
} from './helpers/nodeRangeDrop.js'
import { isListItemContent } from './helpers/isListItemContent.js'
import { removeNode } from './helpers/removeNode.js'
import type { NormalizedNestedOptions } from './types/options.js'
import type { ActiveDragRange } from './types/activeDragRange.js'

type PluginState = {
  locked: boolean
}

const getRelativePos = (state: EditorState, absolutePos: number) => {
  const ystate = ySyncPluginKey.getState(state)

  if (!ystate) {
    return null
  }

  return absolutePositionToRelativePosition(absolutePos, ystate.type, ystate.binding.mapping)
}

const getAbsolutePos = (state: EditorState, relativePos: RelativePosition | null) => {
  const ystate = ySyncPluginKey.getState(state)

  if (!ystate) {
    return -1
  }
  if (relativePos === null) return 0

  return (
    relativePositionToAbsolutePosition(
      ystate.doc,
      ystate.type,
      relativePos,
      ystate.binding.mapping,
    ) || 0
  )
}

const getOuterDomNode = (view: EditorView, domNode: HTMLElement) => {
  let tmpDomNode = domNode

  // Traverse to top level node.
  while (tmpDomNode?.parentNode) {
    if (tmpDomNode.parentNode === view.dom) {
      break
    }

    tmpDomNode = tmpDomNode.parentNode as HTMLElement
  }

  return tmpDomNode
}

export interface DragHandlePluginProps {
  pluginKey?: PluginKey | string
  editor: Editor
  element: HTMLElement
  onNodeChange?: (data: { editor: Editor; node: PMNode | null; pos: number }) => void
  onElementDragStart?: (e: DragEvent) => void
  onElementDragEnd?: (e: DragEvent) => void
  computePositionConfig?: ComputePositionConfig
  getReferencedVirtualElement?: () => VirtualElement | null
  nestedOptions: NormalizedNestedOptions
  dragImageProperties?: string[]
}

export const dragHandlePluginDefaultKey = new PluginKey('dragHandle')

export const DragHandlePlugin = ({
  pluginKey = dragHandlePluginDefaultKey,
  element,
  editor,
  computePositionConfig,
  getReferencedVirtualElement,
  onNodeChange,
  onElementDragStart,
  onElementDragEnd,
  nestedOptions,
  dragImageProperties,
}: DragHandlePluginProps) => {
  const wrapper = document.createElement('div')
  let locked = false
  let currentNode: PMNode | null = null
  let currentNodePos = -1
  let currentNodeRelPos: RelativePosition | null = null
  let rafId: number | null = null
  let pendingMouseCoords: { x: number; y: number } | null = null
  let activeDragRange: ActiveDragRange | null = null
  let pendingRestore: ActiveDragRange | null = null

  function clearDragRangeState() {
    activeDragRange = null
    pendingRestore = null
  }

  function remapPendingRestore(tr: Transaction, state: EditorState) {
    if (!pendingRestore) {
      return
    }

    pendingRestore = mapPendingRestoreAnchor(pendingRestore, tr, {
      isChangeOrigin: isChangeOrigin(tr),
      getAbsolutePos: relativePos => getAbsolutePos(state, relativePos),
    })
  }

  function buildRestoreTransaction(state: EditorState) {
    if (!pendingRestore) {
      return null
    }

    const nodeRangeSelection = createDroppedNodeRangeSelection(
      state.doc,
      pendingRestore.anchorPos,
      pendingRestore.nodeCount,
      pendingRestore.depth,
    )

    if (!nodeRangeSelection) {
      pendingRestore = null
      activeDragRange = null
      return null
    }

    clearDragRangeState()

    return state.tr.setSelection(nodeRangeSelection)
  }

  function hideHandle() {
    if (!element) {
      return
    }

    element.style.visibility = 'hidden'
    element.style.pointerEvents = 'none'
  }

  function showHandle() {
    if (!element) {
      return
    }

    if (!editor.isEditable) {
      hideHandle()
      return
    }

    element.style.visibility = ''
    element.style.pointerEvents = 'auto'
  }

  function repositionDragHandle(dom: Element) {
    const virtualElement = getReferencedVirtualElement?.() || {
      getBoundingClientRect: () => dom.getBoundingClientRect(),
    }

    computePosition(virtualElement, element, computePositionConfig).then(val => {
      Object.assign(element.style, {
        position: val.strategy,
        left: `${val.x}px`,
        top: `${val.y}px`,
      })
    })
  }

  function clearTarget() {
    if (!locked) {
      hideHandle()
    }

    currentNode = null
    currentNodePos = -1
    onNodeChange?.({ editor, node: null, pos: -1 })
  }

  function updateOuterTarget(view: EditorView) {
    // Get domNode from (new) position.
    let domNode = view.nodeDOM(currentNodePos) as HTMLElement

    // Since old element could have been wrapped, we need to find
    // the outer node and take its position and node data.
    domNode = getOuterDomNode(view, domNode)

    // Skip if domNode is editor dom.
    if (domNode === view.dom) {
      return
    }

    // We only want `Element`.
    if (domNode?.nodeType !== 1) {
      return
    }

    const domNodePos = view.posAtDOM(domNode, 0)
    const outerNode = getOuterNode(editor.state.doc, domNodePos)
    const outerNodePos = getOuterNodePos(editor.state.doc, domNodePos) // TODO: needed?

    currentNode = outerNode
    currentNodePos = outerNodePos

    // Memorize relative position to retrieve absolute position in case of collaboration
    currentNodeRelPos = getRelativePos(view.state, currentNodePos)

    onNodeChange?.({ editor, node: currentNode, pos: currentNodePos })

    repositionDragHandle(domNode as Element)
  }

  function updateNestedTarget(view: EditorView) {
    const $pos = view.state.doc.resolve(currentNodePos)

    // Wrapping a block in a list makes the list item the draggable node
    if (nestedOptions.defaultRules && isListItemContent($pos.parent, $pos.index() === 0)) {
      currentNodePos = $pos.before()
    }

    const node = view.state.doc.nodeAt(currentNodePos)
    const dom = view.nodeDOM(currentNodePos)

    // Merging or deleting the node can leave text, an inline node or nothing here
    if (!node || node.isInline || !(dom instanceof Element)) {
      clearTarget()
      return
    }

    currentNode = node
    currentNodeRelPos = getRelativePos(view.state, currentNodePos)
    onNodeChange?.({ editor, node, pos: currentNodePos })
    repositionDragHandle(dom)
  }

  function onDragStart(e: DragEvent) {
    onElementDragStart?.(e)
    dragHandler(
      e,
      editor,
      nestedOptions,
      { node: currentNode, pos: currentNodePos },
      dragImageProperties,
    )

    // remember a multi-block node range so it can be restored after drop
    activeDragRange = getActiveDragRange(editor.state.selection)

    if (element) {
      element.dataset.dragging = 'true'
    }

    setTimeout(() => {
      if (element) {
        element.style.pointerEvents = 'none'
      }
    }, 0)
  }

  function onDragEnd(e: DragEvent) {
    onElementDragEnd?.(e)
    activeDragRange = null
    clearTarget()

    if (element) {
      element.style.pointerEvents = 'auto'
      element.dataset.dragging = 'false'
    }
  }

  function onDrop(e: DragEvent) {
    if (!e.target || !editor.view.dom.contains(e.target as HTMLElement)) {
      return
    }

    // Firefox has a bug where the caret becomes invisible after drag and drop.
    // This workaround forces Firefox to re-render the caret by toggling contentEditable.
    // See: https://bugzilla.mozilla.org/show_bug.cgi?id=1327834
    if (isFirefox()) {
      const editorElement = editor.view.dom

      // Use requestAnimationFrame to ensure the drop operation has completed
      requestAnimationFrame(() => {
        if (editorElement.isContentEditable) {
          editorElement.contentEditable = 'false'
          editorElement.contentEditable = 'true'
        }
      })
    }

    if (!activeDragRange || editor.view.state.selection.empty) {
      return
    }

    const anchorPos = editor.state.selection.from
    const relativeAnchorPos = getRelativePos(editor.state, anchorPos)

    pendingRestore = {
      ...activeDragRange,
      anchorPos,
      relativeAnchorPos: relativeAnchorPos ?? undefined,
    }

    // Dispatch a no-op transaction so appendTransaction can restore the node
    // range after any Yjs isChangeOrigin transactions from the drop have settled.
    editor.view.dispatch(editor.state.tr.setMeta('addToHistory', false))
  }

  // shared teardown for both the unbind() handle and the plugin view destroy
  function cleanup() {
    element.removeEventListener('dragstart', onDragStart)
    element.removeEventListener('dragend', onDragEnd)
    document.removeEventListener('drop', onDrop)

    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
      pendingMouseCoords = null
    }

    clearDragRangeState()
  }

  wrapper.appendChild(element)

  return {
    unbind() {
      cleanup()
    },
    plugin: new Plugin({
      key: typeof pluginKey === 'string' ? new PluginKey(pluginKey) : pluginKey,

      state: {
        init() {
          return { locked: false }
        },
        apply(tr: Transaction, value: PluginState, _oldState: EditorState, state: EditorState) {
          remapPendingRestore(tr, state)

          const isLocked = tr.getMeta('lockDragHandle')
          const hideDragHandle = tr.getMeta('hideDragHandle')

          if (isLocked !== undefined) {
            locked = isLocked
          }

          if (hideDragHandle) {
            hideHandle()

            locked = false
            currentNode = null
            currentNodePos = -1

            onNodeChange?.({ editor, node: null, pos: -1 })

            return value
          }

          // Something has changed and drag handler is visible…
          if (tr.docChanged && currentNodePos !== -1 && element) {
            // Yjs replaces the entire document on every incoming change and needs a special handling.
            // If change comes from another user …
            if (isChangeOrigin(tr)) {
              // https://discuss.yjs.dev/t/y-prosemirror-mapping-a-single-relative-position-when-doc-changes/851/3
              const newPos = getAbsolutePos(state, currentNodeRelPos)

              if (newPos !== currentNodePos) {
                // Set the new position for our current node.
                currentNodePos = newPos

                // We will get the outer node with data and position in views update method.
              }
            } else {
              // … otherwise use ProseMirror mapping to update the position.
              const newPos = tr.mapping.map(currentNodePos)

              if (newPos !== currentNodePos) {
                // TODO: Remove
                // console.log('Position has changed …', { old: currentNodePos, new: newPos }, tr);

                // Set the new position for our current node.
                currentNodePos = newPos

                // Memorize relative position to retrieve absolute position in case of collaboration
                currentNodeRelPos = getRelativePos(state, currentNodePos)

                // We will get the outer node with data and position in views update method.
              }
            }
          }

          return value
        },
      },

      appendTransaction(_transactions, _oldState, newState) {
        return buildRestoreTransaction(newState)
      },

      view: view => {
        element.draggable = true
        element.style.pointerEvents = 'auto'
        element.dataset.dragging = 'false'

        editor.view.dom.parentElement?.appendChild(wrapper)

        wrapper.style.pointerEvents = 'none'
        wrapper.style.position = 'absolute'
        wrapper.style.top = '0'
        wrapper.style.left = '0'
        // Keep the handle above positioned editor content/decorations (e.g. the
        // Pages page header/footer chrome) so it stays visible and clickable.
        wrapper.style.zIndex = '10'

        element.addEventListener('dragstart', onDragStart)
        element.addEventListener('dragend', onDragEnd)
        document.addEventListener('drop', onDrop)

        return {
          update(_, oldState) {
            if (!element) {
              return
            }

            if (!editor.isEditable) {
              hideHandle()
              return
            }

            // Prevent element being draggend while being open.
            if (locked) {
              element.draggable = false
            } else {
              element.draggable = true
            }

            // Recalculate popup position if doc has changend and drag handler is visible.
            if (view.state.doc.eq(oldState.doc) || currentNodePos === -1) {
              return
            }

            if (nestedOptions?.enabled) {
              updateNestedTarget(view)
              return
            }

            updateOuterTarget(view)
          },

          // TODO: Kills even on hot reload
          destroy() {
            cleanup()

            if (element) {
              removeNode(wrapper)
            }
          },
        }
      },

      props: {
        handleDOMEvents: {
          keydown(view) {
            if (!element || locked) {
              return false
            }

            if (view.hasFocus()) {
              hideHandle()
              currentNode = null
              currentNodePos = -1
              onNodeChange?.({ editor, node: null, pos: -1 })

              // We want to still continue with other keydown events.
              return false
            }

            return false
          },
          mouseleave(_view, e) {
            // Do not hide open popup on mouseleave.
            if (locked) {
              return false
            }

            // If e.target is not inside the wrapper, hide.
            if (e.target && !wrapper.contains(e.relatedTarget as HTMLElement)) {
              hideHandle()

              currentNode = null
              currentNodePos = -1

              onNodeChange?.({ editor, node: null, pos: -1 })
            }

            return false
          },

          mousemove(view, e) {
            // Do not continue if popup is not initialized or open.
            if (!element || locked) {
              return false
            }

            // Store latest mouse coords and schedule a single RAF per frame
            pendingMouseCoords = { x: e.clientX, y: e.clientY }

            if (rafId) {
              return false
            }

            rafId = requestAnimationFrame(() => {
              rafId = null

              if (!pendingMouseCoords) {
                return
              }

              const { x, y } = pendingMouseCoords
              pendingMouseCoords = null

              const nodeData = findElementNextToCoords({
                x,
                y,
                direction: 'right',
                editor,
                nestedOptions,
              })

              // Skip if there is no node next to coords
              if (!nodeData.resultElement) {
                return
              }

              let domNode = nodeData.resultElement as HTMLElement
              let targetNode = nodeData.resultNode
              let targetPos = nodeData.pos

              // In nested mode, the node data already contains the correct target
              // In non-nested mode, traverse to the top-level block
              if (!nestedOptions?.enabled) {
                domNode = getOuterDomNode(view, domNode)

                // Skip if domNode is editor dom.
                if (domNode === view.dom) {
                  return
                }

                // We only want `Element`.
                if (domNode?.nodeType !== 1) {
                  return
                }

                const domNodePos = view.posAtDOM(domNode, 0)

                targetNode = getOuterNode(editor.state.doc, domNodePos)
                targetPos = getOuterNodePos(editor.state.doc, domNodePos)
              }

              if (targetNode !== currentNode) {
                currentNode = targetNode
                currentNodePos = targetPos ?? -1

                // Memorize relative position to retrieve absolute position in case of collaboration
                currentNodeRelPos = getRelativePos(view.state, currentNodePos)

                onNodeChange?.({ editor, node: currentNode, pos: currentNodePos })

                // Set nodes clientRect.
                repositionDragHandle(domNode as Element)

                showHandle()
              }
            })

            return false
          },
        },
      },
    }),
  }
}
