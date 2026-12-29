import {
  createBlockMarkdownSpec,
  defaultBlockAt,
  findChildren,
  findParentNode,
  isActive,
  mergeAttributes,
  Node,
} from '@tiptap/core'
import type { Node as PMNode, NodeType, ResolvedPos } from '@tiptap/pm/model'
import { Slice } from '@tiptap/pm/model'
import { NodeSelection, Plugin, PluginKey, Selection, TextSelection } from '@tiptap/pm/state'
import { dropPoint } from '@tiptap/pm/transform'
import type { EditorView, ViewMutationRecord } from '@tiptap/pm/view'

import { findClosestVisibleNode } from './helpers/findClosestVisibleNode.js'
import { isNodeVisible } from './helpers/isNodeVisible.js'
import { setGapCursor } from './helpers/setGapCursor.js'

export interface DetailsRenderToggleButtonOptions {
  /**
   * The toggle button element rendered by the node view.
   */
  element: HTMLButtonElement
  /**
   * The current open state of the details node.
   */
  isOpen: boolean
  /**
   * The current node used to derive toggle button state.
   */
  node: PMNode
}

export interface DetailsOptions {
  /**
   * Specify if the open status should be saved in the document. Defaults to `false`.
   */
  persist: boolean
  /**
   * Specifies a CSS class that is set when toggling the content. Defaults to `is-open`.
   */
  openClassName: string
  /**
   * Show a details node that is created open as open as soon as it is drawn.
   * By default it is opened one tick later, so code that measures right after drawing
   * reads it closed. Only has an effect together with `persist`. Defaults to `false`.
   * @example
   * Details.configure({ persist: true, openWithoutDelay: true })
   */
  openWithoutDelay?: boolean
  /**
   * Custom HTML attributes that should be added to the rendered HTML tag.
   */
  HTMLAttributes: {
    [key: string]: any
  }
  /**
   * Customizes the rendered toggle button.
   */
  renderToggleButton: (options: DetailsRenderToggleButtonOptions) => void
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    details: {
      /**
       * Set a details node
       */
      setDetails: () => ReturnType
      /**
       * Unset a details node
       */
      unsetDetails: () => ReturnType
    }
  }
}

function isInlineSliceForSummary(slice: Slice, summaryNode: PMNode): boolean {
  if (slice.openStart !== slice.openEnd) {
    return false
  }

  let fragment = slice.content

  for (let depth = 0; depth < slice.openStart; depth += 1) {
    if (fragment.childCount !== 1 || !fragment.firstChild) {
      return false
    }

    fragment = fragment.firstChild.content
  }

  const match = summaryNode.contentMatchAt(0).matchFragment(fragment)

  return Boolean(match?.validEnd)
}

function findDetailsSummaryDepth($pos: ResolvedPos, detailsType: NodeType): number {
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    if ($pos.node(depth).type === detailsType) {
      return $pos.depth === depth || $pos.index(depth) === 0 ? depth : -1
    }
  }

  return -1
}

function findDraggedDetailsPos(
  view: EditorView,
  summary: Element,
  detailsType: NodeType,
): number | null {
  const { selection } = view.state

  if (!(selection instanceof TextSelection) || selection.empty) {
    return null
  }

  const { $from, $to } = selection
  const detailsDepth = findDetailsSummaryDepth($from, detailsType)

  if (detailsDepth === -1 || $from.depth < detailsDepth + 1 || $to.depth < detailsDepth + 1) {
    return null
  }

  const summaryPos = $from.before(detailsDepth + 1)

  if (summaryPos !== $to.before(detailsDepth + 1) || view.nodeDOM(summaryPos) !== summary) {
    return null
  }

  return $from.before(detailsDepth)
}

function getSummaryDropInsertPos(
  doc: PMNode,
  pos: number,
  slice: Slice,
  detailsType: NodeType,
): number | null {
  const $pos = doc.resolve(pos)
  const detailsDepth = findDetailsSummaryDepth($pos, detailsType)

  if (detailsDepth === -1) {
    return null
  }

  const summaryNode = $pos.node(detailsDepth).firstChild

  if ($pos.depth > detailsDepth && summaryNode && isInlineSliceForSummary(slice, summaryNode)) {
    return null
  }

  return dropPoint(doc, $pos.pos, new Slice(slice.content, 0, 0))
}

function insertSliceAtDropPos(
  view: EditorView,
  insertPos: number,
  slice: Slice,
  moved: boolean,
): void {
  const tr = view.state.tr

  if (moved) {
    const draggingNode = (view.dragging as { node?: NodeSelection } | null)?.node

    if (draggingNode) {
      draggingNode.replace(tr)
    } else {
      tr.deleteSelection()
    }
  }

  const pos = tr.mapping.map(insertPos)
  const beforeInsert = tr.doc
  const mapStart = tr.mapping.maps.length

  tr.replaceRange(pos, pos, slice)

  if (tr.doc.eq(beforeInsert)) {
    return
  }

  const end = tr.mapping.slice(mapStart).map(pos, 1)

  tr.setSelection(TextSelection.between(tr.doc.resolve(pos), tr.doc.resolve(end)))
  view.focus()
  view.dispatch(tr.setMeta('uiEvent', 'drop'))
}

export const Details = Node.create<DetailsOptions>({
  name: 'details',

  content: 'detailsSummary detailsContent',

  group: 'block',

  defining: true,

  isolating: true,

  // @ts-ignore reason: `allowGapCursor` is not a valid property by default, but the `GapCursor` extension adds it to the Nodeconfig type
  allowGapCursor: false,

  addOptions() {
    return {
      persist: false,
      openClassName: 'is-open',
      openWithoutDelay: false,
      HTMLAttributes: {},
      renderToggleButton: ({ element, isOpen }) => {
        element.setAttribute(
          'aria-label',
          isOpen ? 'Collapse details content' : 'Expand details content',
        )
      },
    }
  },

  addAttributes() {
    if (!this.options.persist) {
      return []
    }

    return {
      open: {
        default: false,
        parseHTML: element => element.hasAttribute('open'),
        renderHTML: ({ open }) => {
          if (!open) {
            return {}
          }

          return { open: '' }
        },
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'details',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['details', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0]
  },

  ...createBlockMarkdownSpec({
    nodeName: 'details',
    content: 'block',
  }),

  addNodeView() {
    return ({ editor, getPos, node, HTMLAttributes }) => {
      const dom = document.createElement('div')
      const attributes = mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        'data-type': this.name,
      })

      Object.entries(attributes).forEach(([key, value]) => dom.setAttribute(key, value))

      const toggle = document.createElement('button')

      toggle.type = 'button'

      const renderToggleButton = (options: Omit<DetailsRenderToggleButtonOptions, 'element'>) => {
        this.options.renderToggleButton({
          element: toggle,
          ...options,
        })
      }

      dom.append(toggle)

      const content = document.createElement('div')

      dom.append(content)

      const toggleDetailsContent = (options?: { setToValue?: boolean; node?: PMNode }) => {
        const { setToValue, node: currentNode = node } = options || {}

        if (setToValue !== undefined) {
          if (setToValue) {
            if (dom.classList.contains(this.options.openClassName)) {
              return
            }
            dom.classList.add(this.options.openClassName)
          } else {
            if (!dom.classList.contains(this.options.openClassName)) {
              return
            }
            dom.classList.remove(this.options.openClassName)
          }
        } else {
          dom.classList.toggle(this.options.openClassName)
        }

        const isOpen = dom.classList.contains(this.options.openClassName)

        renderToggleButton({
          isOpen,
          node: currentNode,
        })

        const event = new Event('toggleDetailsContent')
        const detailsContent = content.querySelector(':scope > div[data-type="detailsContent"]')

        detailsContent?.dispatchEvent(event)
      }

      renderToggleButton({
        isOpen: Boolean(node.attrs.open),
        node,
      })

      if (node.attrs.open) {
        if (this.options.openWithoutDelay) {
          // The content node view reads the open state itself when it is created.
          dom.classList.add(this.options.openClassName)
        } else {
          // The content node view does not exist yet, so the toggle event needs a tick.
          setTimeout(() => toggleDetailsContent({ setToValue: true }))
        }
      }

      toggle.addEventListener('click', () => {
        toggleDetailsContent()

        if (!this.options.persist) {
          editor.commands.focus(undefined, { scrollIntoView: false })

          return
        }

        if (editor.isEditable && typeof getPos === 'function') {
          const { from, to } = editor.state.selection

          editor
            .chain()
            .command(({ tr }) => {
              const pos = getPos()

              if (typeof pos !== 'number') {
                return false
              }

              const currentNode = tr.doc.nodeAt(pos)

              if (currentNode?.type !== this.type) {
                return false
              }

              tr.setNodeMarkup(pos, undefined, {
                ...currentNode.attrs,
                open: !currentNode.attrs.open,
              })

              return true
            })
            .setTextSelection({
              from,
              to,
            })
            .focus(undefined, { scrollIntoView: false })
            .run()
        }
      })

      return {
        dom,
        contentDOM: content,
        ignoreMutation(mutation: ViewMutationRecord) {
          if (mutation.type === 'selection') {
            return false
          }

          const target = mutation.target
          const isInsideWrapper = dom.contains(target)
          const isInsideToggleButton = toggle.contains(target)

          return isInsideToggleButton || !isInsideWrapper || dom === target
        },
        update: updatedNode => {
          if (updatedNode.type !== this.type) {
            return false
          }

          // Only update the open state if set
          if (updatedNode.attrs.open !== undefined) {
            toggleDetailsContent({
              setToValue: updatedNode.attrs.open,
              node: updatedNode,
            })
          } else {
            renderToggleButton({
              isOpen: dom.classList.contains(this.options.openClassName),
              node: updatedNode,
            })
          }

          return true
        },
      }
    }
  },

  addCommands() {
    return {
      setDetails:
        () =>
        ({ state, chain }) => {
          const { schema, selection } = state
          const { $from, $to } = selection
          const range = $from.blockRange($to)

          if (!range) {
            return false
          }

          const slice = state.doc.slice(range.start, range.end)
          const match = schema.nodes.detailsContent.contentMatch.matchFragment(slice.content)

          if (!match) {
            return false
          }

          const content = slice.toJSON()?.content || []

          return chain()
            .insertContentAt(
              { from: range.start, to: range.end },
              {
                type: this.name,
                content: [
                  {
                    type: 'detailsSummary',
                  },
                  {
                    type: 'detailsContent',
                    content,
                  },
                ],
              },
            )
            .setTextSelection(range.start + 2)
            .run()
        },

      unsetDetails:
        () =>
        ({ state, chain }) => {
          const { selection, schema } = state
          const details = findParentNode(node => node.type === this.type)(selection)

          if (!details) {
            return false
          }

          const detailsSummaries = findChildren(
            details.node,
            node => node.type === schema.nodes.detailsSummary,
          )
          const detailsContents = findChildren(
            details.node,
            node => node.type === schema.nodes.detailsContent,
          )

          if (!detailsSummaries.length || !detailsContents.length) {
            return false
          }

          const detailsSummary = detailsSummaries[0]
          const detailsContent = detailsContents[0]
          const from = details.pos
          const $from = state.doc.resolve(from)
          const to = from + details.node.nodeSize
          const range = { from, to }
          const content = (detailsContent.node.content.toJSON() as []) || []
          const defaultTypeForSummary = $from.parent.type.contentMatch.defaultType

          // TODO: this may break for some custom schemas
          const summaryContent = defaultTypeForSummary
            ?.create(null, detailsSummary.node.content)
            .toJSON()
          const mergedContent = [summaryContent, ...content]

          return chain()
            .insertContentAt(range, mergedContent)
            .setTextSelection(from + 1)
            .run()
        },
    }
  },

  addKeyboardShortcuts() {
    return {
      Backspace: () => {
        const { schema, selection } = this.editor.state
        const { empty, $anchor } = selection

        if (!empty || $anchor.parent.type !== schema.nodes.detailsSummary) {
          return false
        }

        // for some reason safari removes the whole text content within a `<summary>`tag on backspace
        // so we have to remove the text manually
        // see: https://discuss.prosemirror.net/t/safari-backspace-bug-with-details-tag/4223
        if ($anchor.parentOffset !== 0) {
          return this.editor.commands.command(({ tr }) => {
            const from = $anchor.pos - 1
            const to = $anchor.pos

            tr.delete(from, to)

            return true
          })
        }

        return this.editor.commands.unsetDetails()
      },

      // Creates a new node below it if it is closed.
      // Otherwise inside `DetailsContent`.
      Enter: ({ editor }) => {
        const { state, view } = editor
        const { schema, selection } = state
        const { $head } = selection

        if ($head.parent.type !== schema.nodes.detailsSummary) {
          return false
        }

        const isVisible = isNodeVisible($head.after() + 1, editor)
        const above = isVisible ? state.doc.nodeAt($head.after()) : $head.node(-2)

        if (!above) {
          return false
        }

        const after = isVisible ? 0 : $head.indexAfter(-1)
        const type = defaultBlockAt(above.contentMatchAt(after))

        if (!type || !above.canReplaceWith(after, after, type)) {
          return false
        }

        const node = type.createAndFill()

        if (!node) {
          return false
        }

        const pos = isVisible ? $head.after() + 1 : $head.after(-1)
        const tr = state.tr.replaceWith(pos, pos, node)
        const $pos = tr.doc.resolve(pos)
        const newSelection = Selection.near($pos, 1)

        tr.setSelection(newSelection)
        tr.scrollIntoView()
        view.dispatch(tr)

        return true
      },

      // The default gapcursor implementation can’t handle hidden content, so we need to fix this.
      ArrowRight: ({ editor }) => {
        return setGapCursor(editor, 'right')
      },

      // The default gapcursor implementation can’t handle hidden content, so we need to fix this.
      ArrowDown: ({ editor }) => {
        return setGapCursor(editor, 'down')
      },
    }
  },

  addProseMirrorPlugins() {
    return [
      // This plugin prevents text selections within the hidden content in `DetailsContent`.
      // The cursor is moved to the next visible position.
      new Plugin({
        key: new PluginKey('detailsSelection'),
        // Ensure dragging from a summary moves the entire details node
        props: {
          handleDOMEvents: {
            dragstart: (view, event) => {
              const target = event.target
              const element =
                target instanceof Element
                  ? target
                  : target instanceof Text
                    ? target.parentElement
                    : null
              const summary = element?.closest('summary')

              if (!summary) {
                return false
              }

              const detailsPos = findDraggedDetailsPos(view, summary, this.type)

              if (detailsPos !== null) {
                view.dispatch(
                  view.state.tr.setSelection(NodeSelection.create(view.state.doc, detailsPos)),
                )
              }

              return false
            },
          },
          // Avoid splitting a target details node when dropping a multi-block slice onto its summary
          handleDrop: (view, event, slice, moved) => {
            if (!slice.size || (slice.openStart === 0 && slice.openEnd === 0)) {
              return false
            }

            const eventPos = view.posAtCoords({ left: event.clientX, top: event.clientY })

            if (!eventPos) {
              return false
            }

            const insertPos = getSummaryDropInsertPos(
              view.state.doc,
              eventPos.pos,
              slice,
              this.type,
            )

            if (insertPos === null) {
              return false
            }

            this.editor.emit('drop', {
              editor: this.editor,
              event,
              slice,
              moved,
            })
            insertSliceAtDropPos(view, insertPos, slice, moved)

            return true
          },
        },
        appendTransaction: (transactions, oldState, newState) => {
          const { editor, type } = this
          const isComposing = editor.view.composing

          if (isComposing) {
            return
          }

          const selectionSet = transactions.some(transaction => transaction.selectionSet)

          if (!selectionSet || !oldState.selection.empty || !newState.selection.empty) {
            return
          }

          const detailsIsActive = isActive(newState, type.name)

          if (!detailsIsActive) {
            return
          }

          const { $from } = newState.selection
          const isVisible = isNodeVisible($from.pos, editor)

          if (isVisible) {
            return
          }

          const details = findClosestVisibleNode($from, node => node.type === type, editor)

          if (!details) {
            return
          }

          const detailsSummaries = findChildren(
            details.node,
            node => node.type === newState.schema.nodes.detailsSummary,
          )

          if (!detailsSummaries.length) {
            return
          }

          const detailsSummary = detailsSummaries[0]
          const selectionDirection =
            oldState.selection.from < newState.selection.from ? 'forward' : 'backward'
          const correctedPosition =
            selectionDirection === 'forward'
              ? details.start + detailsSummary.pos
              : details.pos + detailsSummary.pos + detailsSummary.node.nodeSize
          const selection = TextSelection.create(newState.doc, correctedPosition)
          const transaction = newState.tr.setSelection(selection)

          return transaction
        },
      }),
    ]
  },
})
