import {
  type Extensions,
  combineTransactionSteps,
  Extension,
  findChildren,
  findChildrenInRange,
  getChangedRanges,
  isProseMirrorCellSelection,
  splitExtensions,
} from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import { Fragment, Slice } from '@tiptap/pm/model'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { v4 as uuidv4 } from 'uuid'

import { findDuplicates } from './helpers/findDuplicates.js'
import { updatePrependedTextblockIds } from './helpers/updatePrependedTextblockIds.js'

export type UniqueIDGenerationContext = {
  node: PMNode
  pos: number
}

export interface UniqueIDOptions {
  /**
   * The name of the attribute to add the unique ID to.
   * @default "id"
   */
  attributeName: string
  /**
   * The types of nodes to add unique IDs to.
   * Use `"all"` to add IDs to every node type except `doc` and `text`.
   * @default []
   */
  types: string[] | 'all'
  /**
   * The function that generates the unique ID. By default, a UUID v4 is
   * generated. However, you can provide your own function to generate the
   * unique ID based on the node type and the position.
   */
  generateID: (ctx: UniqueIDGenerationContext) => any
  /**
   * Ignore some mutations, for example applied from other users through the collaboration plugin.
   *
   * @default null
   */
  filterTransaction: ((transaction: Transaction) => boolean) | null
  /**
   * Whether to update the document by adding unique IDs to the nodes. Set this
   * property to `false` if the document is in `readonly` mode, is immutable, or
   * you don't want it to be modified.
   *
   * @default true
   */
  updateDocument: boolean
}

const resolveTypes = (types: UniqueIDOptions['types'], extensions: Extensions): string[] => {
  if (types !== 'all') {
    return types
  }

  const { nodeExtensions } = splitExtensions(extensions)

  return nodeExtensions
    .map(extension => extension.name)
    .filter(type => type !== 'doc' && type !== 'text')
}

// The default id generator. Kept as a reference so transformPasted can tell
// it apart from a custom generateID, which may read pos.
const defaultGenerateID: UniqueIDOptions['generateID'] = () => uuidv4()

export const UniqueID = Extension.create<UniqueIDOptions>({
  name: 'uniqueID',

  // we’ll set a very high priority to make sure this runs first
  // and is compatible with `appendTransaction` hooks of other extensions
  priority: 10000,

  addOptions() {
    return {
      attributeName: 'id',
      types: [],
      generateID: defaultGenerateID,
      filterTransaction: null,
      updateDocument: true,
    }
  },

  addStorage() {
    return {
      needsInitialIdGeneration: false,
    }
  },

  addGlobalAttributes() {
    const types = resolveTypes(this.options.types, this.extensions)

    return [
      {
        types,
        attributes: {
          [this.options.attributeName]: {
            default: null,
            parseHTML: element => element.getAttribute(`data-${this.options.attributeName}`),
            renderHTML: attributes => {
              if (!attributes[this.options.attributeName]) {
                return {}
              }

              return {
                [`data-${this.options.attributeName}`]: attributes[this.options.attributeName],
              }
            },
          },
        },
      },
    ]
  },

  // check initial content for missing ids
  onCreate() {
    if (!this.options.updateDocument) {
      return
    }

    const collaboration = this.editor.extensionManager.extensions.find(
      ext => ext.name === 'collaboration',
    )
    const collaborationCaret = this.editor.extensionManager.extensions.find(
      ext => ext.name === 'collaborationCaret',
    )

    const collabExtensions = [collaboration, collaborationCaret].filter(Boolean)
    const collab = collabExtensions.find(ext => ext?.options?.provider)
    const provider = collab?.options?.provider

    const createIds = () => {
      const { view, state } = this.editor
      const { tr, doc } = state
      const types = resolveTypes(this.options.types, this.editor.extensionManager.extensions)
      const { attributeName, generateID } = this.options
      const nodesWithoutId = findChildren(doc, node => {
        return types.includes(node.type.name) && node.attrs[attributeName] === null
      })

      nodesWithoutId.forEach(({ node, pos }) => {
        tr.setNodeMarkup(pos, undefined, {
          ...node.attrs,
          [attributeName]: generateID({ node, pos }),
        })
      })

      tr.setMeta('addToHistory', false)

      view.dispatch(tr)

      if (provider) {
        provider.off('synced', createIds)
      }
    }

    /**
     * We need to handle collaboration a bit different here
     * because we can't automatically add IDs when the provider is not yet synced
     * otherwise we end up with empty paragraphs
     */
    if (collaboration) {
      if (provider) {
        provider.on('synced', createIds)
        // Detach on destroy too, in case the editor is destroyed before the
        // provider syncs — otherwise `createIds` (and the editor it closes over)
        // stays referenced by the shared provider and leaks.
        this.storage.cleanupSyncedListener = () => provider.off('synced', createIds)
      }
      // When collaboration is present but no provider is in extension options,
      // needsInitialIdGeneration was already set in addProseMirrorPlugins
      // (which runs synchronously during editor construction, before any
      // y-sync$ transaction can arrive).
    } else {
      return createIds()
    }
  },

  onDestroy() {
    this.storage.cleanupSyncedListener?.()
  },

  addProseMirrorPlugins() {
    if (!this.options.updateDocument) {
      return []
    }

    // Capture storage via closure so appendTransaction can access `needsInitialIdGeneration`.
    // `extensionManager.extensions` returns different objects than `this` due to
    // Tiptap's child-extension flattening, so we capture the reference directly.
    const extensionStorage = this.storage

    // Detect collaboration early — before any y-sync$ transaction can arrive.
    // onCreate runs on a deferred setTimeout(0), so a y-sync$ transaction could
    // be applied before it. Setting the flag here (synchronous during editor
    // construction) ensures the first y-sync$ is always handled.
    const collaboration = this.editor.extensionManager.extensions.find(
      ext => ext.name === 'collaboration',
    )
    const collaborationCaret = this.editor.extensionManager.extensions.find(
      ext => ext.name === 'collaborationCaret',
    )
    const collabExtensions = [collaboration, collaborationCaret].filter(Boolean)
    const collabWithProvider = collabExtensions.find(ext => ext?.options?.provider)

    if (collaboration && !collabWithProvider) {
      extensionStorage.needsInitialIdGeneration = true
    }

    let dragSourceElement: Element | null = null
    let transformPasted = false
    let pendingInitialIds: WeakMap<object, unknown> | undefined
    const types = resolveTypes(this.options.types, this.editor.extensionManager.extensions)
    const fragment =
      collaboration?.options.fragment ??
      collaboration?.options.document?.getXmlFragment(collaboration.options.field)

    const scheduleInitialIdSync = (
      ids: WeakMap<object, unknown>,
      mapping?: ReadonlyMap<object, PMNode | PMNode[]>,
    ) => {
      if (!fragment || pendingInitialIds) {
        return
      }

      pendingInitialIds = ids

      // Let the Yjs binding release its mutex before writing IDs back.
      queueMicrotask(() => {
        if (!this.editor.isMounted || pendingInitialIds !== ids) {
          return
        }

        pendingInitialIds = undefined
        if (fragment.length === 0) {
          return
        }

        extensionStorage.needsInitialIdGeneration = false
        const { state, view } = this.editor
        const { attributeName } = this.options
        // A startup edit may have already synced or removed the changed nodes.
        const syncedNodes = new Set(mapping?.values())
        const [target] = findChildren(
          state.doc,
          node => types.includes(node.type.name) && !syncedNodes.has(node),
        )
        if (!target) {
          return
        }

        // Yjs needs a step to exclude the write from undo history.
        view.dispatch(
          state.tr
            .setNodeAttribute(target.pos, attributeName, target.node.attrs[attributeName])
            .setStoredMarks(state.storedMarks)
            .setMeta('__uniqueIDTransaction', true)
            .setMeta('addToHistory', false),
        )
      })
    }

    const addInitialIds = (
      state: EditorState,
      mapping?: ReadonlyMap<object, PMNode | PMNode[]>,
    ) => {
      if (!extensionStorage.needsInitialIdGeneration || fragment?.length === 0) {
        return
      }

      const { tr } = state
      const { attributeName, generateID } = this.options
      const seen = new Set<string>()
      const ids = pendingInitialIds ?? new WeakMap<object, unknown>()
      const sharedNodes = new Map<PMNode, object>()
      mapping?.forEach((node, sharedType) => {
        if (!Array.isArray(node)) {
          sharedNodes.set(node, sharedType)
        }
      })

      findChildren(state.doc, node => types.includes(node.type.name)).forEach(({ node, pos }) => {
        const currentId = node.attrs[attributeName]
        if (currentId === null || seen.has(currentId)) {
          const sharedType = sharedNodes.get(node)
          const pendingId = sharedType && ids.get(sharedType)
          const id = pendingId ?? generateID({ node, pos })
          if (sharedType) {
            ids.set(sharedType, id)
          }
          tr.setNodeMarkup(pos, undefined, {
            ...node.attrs,
            [attributeName]: id,
          })
        } else {
          seen.add(currentId)
        }
      })

      if (!pendingInitialIds && (!fragment || !tr.steps.length)) {
        extensionStorage.needsInitialIdGeneration = false
      }
      if (!tr.steps.length) {
        return
      }

      scheduleInitialIdSync(ids, mapping)
      return tr
        .setStoredMarks(state.storedMarks)
        .setMeta('__uniqueIDTransaction', true)
        .setMeta('addToHistory', false)
    }

    return [
      new Plugin({
        key: new PluginKey('uniqueID'),

        appendTransaction: (transactions, oldState, newState) => {
          const hasDocChanges =
            transactions.some(transaction => transaction.docChanged) &&
            !oldState.doc.eq(newState.doc)
          const filterTransactions =
            this.options.filterTransaction &&
            transactions.some(tr => !this.options.filterTransaction?.(tr))

          const syncPlugin =
            fragment &&
            newState.plugins.find(plugin => plugin.getState(newState)?.type === fragment)
          const isCollabTransaction = transactions.some(tr =>
            syncPlugin ? tr.getMeta(syncPlugin) : !fragment && tr.getMeta('y-sync$'),
          )

          if (isCollabTransaction) {
            return addInitialIds(newState, syncPlugin?.getState(newState)?.binding?.mapping)
          }

          if (!hasDocChanges || filterTransactions) {
            return
          }

          const { tr } = newState

          const { attributeName, generateID } = this.options
          const transform = combineTransactionSteps(oldState.doc, transactions as Transaction[])
          const { mapping } = transform
          updatePrependedTextblockIds(tr, transactions[0], transform, types, this.options)
          const docAfterPrepend = tr.doc

          // get changed ranges based on the old state
          const changes = getChangedRanges(transform)

          changes.forEach(({ newRange }) => {
            const newNodes = findChildrenInRange(docAfterPrepend, newRange, node => {
              return types.includes(node.type.name)
            })

            const newIds = newNodes
              .map(({ node }) => node.attrs[attributeName])
              .filter(id => id !== null)

            newNodes.forEach(({ node, pos }, i) => {
              // instead of checking `node.attrs[attributeName]` directly
              // we look at the current state of the node within `tr.doc`.
              // this helps to prevent adding new ids to the same node
              // if the node changed multiple times within one transaction
              const id = tr.doc.nodeAt(pos)?.attrs[attributeName]

              if (id === null) {
                tr.setNodeMarkup(pos, undefined, {
                  ...node.attrs,
                  [attributeName]: generateID({ node, pos }),
                })

                return
              }

              const nextNode = newNodes[i + 1]

              if (nextNode && node.content.size === 0) {
                const nextNodeInTr = tr.doc.nodeAt(nextNode.pos)
                if (
                  nextNodeInTr?.attrs[attributeName] &&
                  nextNodeInTr.attrs[attributeName] !== id
                ) {
                  return
                }

                tr.setNodeMarkup(nextNode.pos, undefined, {
                  ...nextNode.node.attrs,
                  [attributeName]: id,
                })
                newIds[i + 1] = id

                const generatedId = generateID({ node, pos })

                tr.setNodeMarkup(pos, undefined, {
                  ...node.attrs,
                  [attributeName]: generatedId,
                })
                newIds[i] = generatedId

                return tr
              }

              const duplicatedNewIds = findDuplicates(newIds)

              // check if the node doesn’t exist in the old state
              const { deleted } = mapping.invert().mapResult(pos)

              const newNode = deleted && duplicatedNewIds.includes(id)

              if (newNode) {
                tr.setNodeMarkup(pos, undefined, {
                  ...node.attrs,
                  [attributeName]: generateID({ node, pos }),
                })
              }
            })
          })

          if (!tr.steps.length) {
            return
          }

          // `tr.setNodeMarkup` resets the stored marks
          // so we'll restore them if they exist
          tr.setStoredMarks(newState.tr.storedMarks)

          // Mark this transaction as coming from UniqueID
          // to prevent infinite loops with other extensions (e.g., TrailingNode)
          tr.setMeta('__uniqueIDTransaction', true)

          return tr
        },

        // we register a global drag handler to track the current drag source element
        view(view) {
          const handleDragstart = (event: DragEvent) => {
            dragSourceElement = view.dom.parentElement?.contains(event.target as Element)
              ? view.dom.parentElement
              : null
          }

          window.addEventListener('dragstart', handleDragstart)

          return {
            destroy() {
              pendingInitialIds = undefined
              window.removeEventListener('dragstart', handleDragstart)
            },
          }
        },

        props: {
          // `handleDOMEvents` is called before `transformPasted`
          // so we can do some checks before
          handleDOMEvents: {
            // only create new ids for dropped content
            // or dropped content while holding `alt`
            // or content is dragged from another editor
            drop: (view, event) => {
              if (
                dragSourceElement !== view.dom.parentElement ||
                event.dataTransfer?.effectAllowed === 'copyMove' ||
                event.dataTransfer?.effectAllowed === 'copy'
              ) {
                dragSourceElement = null
                transformPasted = true
              }

              return false
            },
            // always create new ids on pasted content
            paste: () => {
              transformPasted = true

              return false
            },
          },

          // Give pasted nodes fresh ids right away, so appendTransaction
          // doesn’t add one step per node afterwards.
          transformPasted: (slice, view) => {
            if (!transformPasted) {
              return slice
            }

            // reset check
            transformPasted = false

            // Pasting into a cell selection repeats the slice to fill it,
            // so ids given here would repeat. Let appendTransaction assign them.
            if (isProseMirrorCellSelection(view.state.selection)) {
              return slice
            }

            const { attributeName, generateID } = this.options
            const removeId = (fragment: Fragment): Fragment => {
              const list: PMNode[] = []

              fragment.forEach(node => {
                // don’t touch text nodes
                if (node.isText) {
                  list.push(node)

                  return
                }

                // check for any other child nodes
                if (!types.includes(node.type.name)) {
                  list.push(node.copy(removeId(node.content)))

                  return
                }

                // remove id
                const nodeWithoutId = node.type.create(
                  {
                    ...node.attrs,
                    [attributeName]: null,
                  },
                  removeId(node.content),
                  node.marks,
                )

                list.push(nodeWithoutId)
              })

              return Fragment.from(list)
            }

            // Give every pasted node a fresh id. The position is the paste
            // position plus the node’s offset in the slice: exact when the
            // slice is not open at the start, approximate when it is.
            const giveIds = (fragment: Fragment, pos: number): Fragment => {
              const list: PMNode[] = []

              fragment.forEach((node, offset) => {
                const nodePos = pos + offset

                // don’t touch text nodes
                if (node.isText) {
                  list.push(node)

                  return
                }

                const content = giveIds(node.content, nodePos + 1)

                // check for any other child nodes
                if (!types.includes(node.type.name)) {
                  list.push(node.copy(content))

                  return
                }

                // give the node a new id
                const nodeWithId = node.type.create(
                  {
                    ...node.attrs,
                    [attributeName]: generateID({ node, pos: nodePos }),
                  },
                  content,
                  node.marks,
                )

                list.push(nodeWithId)
              })

              return Fragment.from(list)
            }

            // A custom generateID may read pos, and a slice has no final
            // positions yet, so keep stripping ids and let appendTransaction
            // assign them once the nodes are in the document.
            if (generateID !== defaultGenerateID) {
              return new Slice(removeId(slice.content), slice.openStart, slice.openEnd)
            }

            return new Slice(
              giveIds(slice.content, view.state.selection.from),
              slice.openStart,
              slice.openEnd,
            )
          },
        },
      }),
    ]
  },
})
