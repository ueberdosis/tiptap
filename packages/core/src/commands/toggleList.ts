import { Fragment } from '@tiptap/pm/model'
import type { Node as ProseMirrorNode, NodeType } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { TextSelection } from '@tiptap/pm/state'
import { canJoin } from '@tiptap/pm/transform'

import { findParentNode } from '../helpers/findParentNode.js'
import { getNodeType } from '../helpers/getNodeType.js'
import { isList } from '../helpers/isList.js'
import type { Extensions, RawCommands } from '../types.js'
import { convertListItems } from './utils/convertListItems.js'
import { findNodePosition } from './utils/findNodePosition.js'

/**
 * Normalise a list type attribute for comparison.
 * Treats null, undefined, and "1" as equivalent (the default numeric type).
 */
function normalizeListType(type: string | null | undefined): string | null {
  return !type || type === '1' ? null : type
}

/**
 * Check if two list type attributes are compatible for joining.
 * Lists can only join when they have the same type (both default, or both the same non-default type).
 */
function areListTypesCompatible(
  typeA: string | null | undefined,
  typeB: string | null | undefined,
): boolean {
  return normalizeListType(typeA) === normalizeListType(typeB)
}

/**
 * Normalize an ordered-list start value for comparison.
 * Missing values use the schema default of 1.
 */
function normalizeListStart(start: unknown): unknown {
  if (start == null) {
    return 1
  }
  if (typeof start === 'string') {
    const numeric = Number(start)
    return Number.isNaN(numeric) ? start : numeric
  }
  return start
}

/**
 * Check if two ordered-list start values describe the same numbering.
 * `Object.is` keeps two malformed `NaN` values compatible.
 */
function areListStartsCompatible(startA: unknown, startB: unknown): boolean {
  return Object.is(normalizeListStart(startA), normalizeListStart(startB))
}

/**
 * Check if two list directions are compatible for joining.
 * Missing values share the schema default.
 */
function areListDirectionsCompatible(dirA: unknown, dirB: unknown): boolean {
  return Object.is(dirA ?? null, dirB ?? null)
}

/**
 * List attributes with dedicated comparison rules above.
 */
const HANDLED_LIST_ATTRIBUTES = ['type', 'start', 'dir']

/**
 * Check whether a value is a plain object (a JSON-like record).
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const prototype = Object.getPrototypeOf(value)

  return prototype === Object.prototype || prototype === null
}

/**
 * Compare two attribute values. Arrays and plain objects are compared by
 * content because list attributes may hold any JSON-serializable value.
 */
function areAttributeValuesEqual(valueA: unknown, valueB: unknown): boolean {
  if (Object.is(valueA, valueB)) {
    return true
  }

  if (Array.isArray(valueA) && Array.isArray(valueB)) {
    return (
      valueA.length === valueB.length &&
      Array.from(valueA).every((item, index) => areAttributeValuesEqual(item, valueB[index]))
    )
  }

  if (isPlainObject(valueA) && isPlainObject(valueB)) {
    const keysA = Object.keys(valueA)

    return (
      keysA.length === Object.keys(valueB).length &&
      keysA.every(
        key =>
          Object.prototype.hasOwnProperty.call(valueB, key) &&
          areAttributeValuesEqual(valueA[key], valueB[key]),
      )
    )
  }

  return false
}

/**
 * Attributes that do not take part in the join comparison for a list type:
 * the attributes with dedicated rules above, plus the attribute added by the
 * UniqueID extension when it is configured for the list type. A unique ID
 * identifies a node instead of formatting it, so differing IDs must not stop
 * adjacent lists from joining.
 */
function getIgnoredListAttributes(extensions: Extensions, listType: NodeType): Set<string> {
  const ignored = new Set<string>(HANDLED_LIST_ATTRIBUTES)
  const uniqueId = extensions.find(extension => extension.name === 'uniqueID')

  if (!uniqueId) {
    return ignored
  }

  const { attributeName, types } = uniqueId.options
  const coversListType = types === 'all' || (Array.isArray(types) && types.includes(listType.name))

  if (coversListType) {
    ignored.add(typeof attributeName === 'string' ? attributeName : 'id')
  }

  return ignored
}

/**
 * Check if attributes contributed by other extensions match on both lists.
 * Joining keeps the attributes of the earlier list, so lists that differ in
 * something like `textAlign` (added by TextAlign to configured list types)
 * must remain separate.
 */
function areListExtraAttributesCompatible(
  firstList: ProseMirrorNode,
  secondList: ProseMirrorNode,
  ignoredAttributes: ReadonlySet<string>,
): boolean {
  const names = new Set([...Object.keys(firstList.attrs), ...Object.keys(secondList.attrs)])

  for (const name of names) {
    if (ignoredAttributes.has(name)) {
      continue
    }

    if (!areAttributeValuesEqual(firstList.attrs[name] ?? null, secondList.attrs[name] ?? null)) {
      return false
    }
  }

  return true
}

/**
 * Check if list attributes are compatible for joining.
 * Joining keeps the attributes of the earlier list, so lists with different
 * numbering settings or formatting attributes must remain separate.
 */
function areListAttributesCompatible(
  firstList: ProseMirrorNode,
  secondList: ProseMirrorNode,
  ignoredAttributes: ReadonlySet<string>,
): boolean {
  return (
    areListTypesCompatible(firstList.attrs.type, secondList.attrs.type) &&
    areListStartsCompatible(firstList.attrs.start, secondList.attrs.start) &&
    areListDirectionsCompatible(firstList.attrs.dir, secondList.attrs.dir) &&
    areListExtraAttributesCompatible(firstList, secondList, ignoredAttributes)
  )
}

const joinListBackwards = (
  tr: Transaction,
  listType: NodeType,
  ignoredAttributes: ReadonlySet<string>,
): boolean => {
  const list = findParentNode(node => node.type === listType)(tr.selection)

  if (!list) {
    return true
  }

  const before = tr.doc.resolve(Math.max(0, list.pos - 1)).before(list.depth)

  if (before === undefined) {
    return true
  }

  const nodeBefore = tr.doc.nodeAt(before)
  const canJoinBackwards = list.node.type === nodeBefore?.type && canJoin(tr.doc, list.pos)

  if (!canJoinBackwards) {
    return true
  }

  // Don't join if the attributes are incompatible (for example, lists with
  // different numbering styles or start values).
  if (!areListAttributesCompatible(list.node, nodeBefore, ignoredAttributes)) {
    return true
  }

  tr.join(list.pos)

  return true
}

const joinListForwards = (
  tr: Transaction,
  listType: NodeType,
  ignoredAttributes: ReadonlySet<string>,
): boolean => {
  const list = findParentNode(node => node.type === listType)(tr.selection)

  if (!list) {
    return true
  }

  const after = tr.doc.resolve(list.start).after(list.depth)

  if (after === undefined) {
    return true
  }

  const nodeAfter = tr.doc.nodeAt(after)
  const canJoinForwards = list.node.type === nodeAfter?.type && canJoin(tr.doc, after)

  if (!canJoinForwards) {
    return true
  }

  // Don't join if the attributes are incompatible.
  if (!areListAttributesCompatible(list.node, nodeAfter, ignoredAttributes)) {
    return true
  }

  tr.join(after)

  return true
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    toggleList: {
      /**
       * Toggle between different list types.
       * @param listTypeOrName The type or name of the list.
       * @param itemTypeOrName The type or name of the list item.
       * @param keepMarks Keep marks when toggling.
       * @param attributes Attributes for the new list.
       * @example editor.commands.toggleList('bulletList', 'listItem')
       */
      toggleList: (
        listTypeOrName: string | NodeType,
        itemTypeOrName: string | NodeType,
        keepMarks?: boolean,
        attributes?: Record<string, any>,
      ) => ReturnType
    }
  }
}

function createInnerSelectionForWholeDocList(tr: Transaction) {
  const doc = tr.doc
  const list = doc.firstChild

  if (!list) {
    return null
  }

  // Move the root AllSelection into the list so liftListItem can operate
  // while preserving a valid text selection.
  const $start = doc.resolve(1)
  const $end = doc.resolve(list.nodeSize - 1)

  return TextSelection.between($start, $end)
}

export const toggleList: RawCommands['toggleList'] =
  (listTypeOrName, itemTypeOrName, keepMarks, attributes = {}) =>
  ({ editor, tr, state, dispatch, chain, commands, can }) => {
    const { extensions, splittableMarks } = editor.extensionManager
    const listType = getNodeType(listTypeOrName, state.schema)
    const itemType = getNodeType(itemTypeOrName, state.schema)
    const ignoredListAttributes = getIgnoredListAttributes(extensions, listType)
    const { selection, storedMarks } = state
    const { $from, $to } = selection
    const range = $from.blockRange($to)

    const marks = storedMarks || (selection.$to.parentOffset && selection.$from.marks())

    if (!range) {
      return false
    }

    const parentList = findParentNode(node => isList(node.type.name, extensions))(selection)

    // Treat a sole top-level list selected with Ctrl/Cmd+A as the active list,
    // since findParentNode cannot detect it from the document root.
    const isAllSelection = selection.from === 0 && selection.to === state.doc.content.size
    const topLevelNodes = state.doc.content.content
    const soleTopLevelNode = topLevelNodes.length === 1 ? topLevelNodes[0] : null
    const allSelectionList =
      isAllSelection && soleTopLevelNode && isList(soleTopLevelNode.type.name, extensions)
        ? {
            node: soleTopLevelNode,
            pos: 0,
            depth: 0,
          }
        : null

    const currentList = parentList ?? allSelectionList

    const isInsideExistingList =
      !!parentList && range.depth >= 1 && range.depth - parentList.depth <= 1

    const hasWholeDocSelectedList = !!allSelectionList
    if ((isInsideExistingList || hasWholeDocSelectedList) && currentList) {
      // remove list
      if (currentList.node.type === listType) {
        if (isAllSelection && hasWholeDocSelectedList) {
          return chain()
            .command(({ tr: trx, dispatch: disp }) => {
              // Move the root AllSelection into the list before lifting it.
              const nextSelection = createInnerSelectionForWholeDocList(trx)

              if (!nextSelection) {
                return false
              }

              trx.setSelection(nextSelection)

              if (disp) {
                disp(trx)
              }

              return true
            })
            .liftListItem(itemType)
            .run()
        }

        return commands.liftListItem(itemType)
      }

      // change list type: same item type (e.g., bulletList to orderedList)
      if (
        isList(currentList.node.type.name, extensions) &&
        listType.validContent(currentList.node.content)
      ) {
        return chain()
          .command(() => {
            tr.setNodeMarkup(currentList.pos, listType, {
              ...currentList.node.attrs,
              ...attributes,
            })

            return true
          })
          .command(() => joinListBackwards(tr, listType, ignoredListAttributes))
          .command(() => joinListForwards(tr, listType, ignoredListAttributes))
          .run()
      }

      // change list type: cross-item-type conversion
      // Handles cases like bulletList(listItem) to taskList(taskItem)
      // where the list item type differs between source and target lists.
      if (isList(currentList.node.type.name, extensions)) {
        const currentItemType = currentList.node.firstChild?.type

        if (currentItemType && currentItemType !== itemType) {
          const convertedItems = convertListItems(currentList.node, {
            listType,
            itemType,
            isListNode: node => isList(node.type.name, extensions),
          })

          const convertedContent = convertedItems ? Fragment.from(convertedItems) : null

          if (!convertedContent || !listType.validContent(convertedContent)) {
            return false
          }

          return chain()
            .command(() => {
              const { $anchor, $head } = tr.selection
              const anchorParent = $anchor.parent
              const headParent = $head.parent
              const anchorOffset = $anchor.parentOffset
              const headOffset = $head.parentOffset
              let newList: ProseMirrorNode

              try {
                newList = listType.create(attributes, convertedContent)
              } catch {
                return false
              }

              tr.replaceWith(currentList.pos, currentList.pos + currentList.node.nodeSize, newList)

              if (anchorParent.inlineContent && headParent.inlineContent) {
                const anchorParentPos = findNodePosition(newList, anchorParent)
                const headParentPos = findNodePosition(newList, headParent)

                if (anchorParentPos !== null && headParentPos !== null) {
                  const anchor = currentList.pos + anchorParentPos + 2 + anchorOffset
                  const head = currentList.pos + headParentPos + 2 + headOffset

                  tr.setSelection(TextSelection.create(tr.doc, anchor, head))
                }
              }

              return true
            })
            .command(() => joinListBackwards(tr, listType, ignoredListAttributes))
            .command(() => joinListForwards(tr, listType, ignoredListAttributes))
            .run()
        }
      }
    }

    if (!keepMarks || !marks || !dispatch) {
      return (
        chain()
          // try to convert node to default node if needed
          .command(() => {
            const canWrapInList = can().wrapInList(listType, attributes)
            if (canWrapInList) {
              return true
            }
            return commands.clearNodes()
          })
          .wrapInList(listType, attributes)
          .command(() => joinListBackwards(tr, listType, ignoredListAttributes))
          .command(() => joinListForwards(tr, listType, ignoredListAttributes))
          .run()
      )
    }

    return (
      chain()
        // try to convert node to default node if needed
        .command(() => {
          const canWrapInList = can().wrapInList(listType, attributes)

          const filteredMarks = marks.filter(mark => splittableMarks.includes(mark.type.name))

          tr.ensureMarks(filteredMarks)

          if (canWrapInList) {
            return true
          }
          return commands.clearNodes()
        })
        .wrapInList(listType, attributes)
        .command(() => joinListBackwards(tr, listType, ignoredListAttributes))
        .command(() => joinListForwards(tr, listType, ignoredListAttributes))
        .run()
    )
  }
