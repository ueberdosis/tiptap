import type {
  CursorAwarenessLastSelection,
  CursorAwarenessSelection,
  CursorAwarenessState,
} from '../../types/CursorAwarenessState.js'
import type { EditorState } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'
import type { CursorUser } from '../../types/CursorUser.js'
import type { CursorPluginOptions } from '../../types/CursorPluginOptions.js'
import * as Y from 'yjs'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { Plugin } from 'prosemirror-state'
import { Awareness } from 'y-protocols/awareness'
import { absolutePositionToRelativePosition } from '../utils/positions/absolutePositionToRelativePosition.js'
import { isStructuralTransaction } from '../utils/positions/isStructuralTransaction.js'
import { relativePositionToAbsolutePosition } from '../utils/positions/relativePositionToAbsolutePosition.js'
import { setMeta } from './setMeta.js'
import { yCursorPluginKey, ySyncPluginKey } from './keys.js'
import * as math from 'lib0/math'

type AwarenessChange = { added: number[]; updated: number[]; removed: number[] }

export const defaultAwarenessStateFilter = (
  currentClientId: number,
  userClientId: number,
  _user: Record<string, unknown>,
) => currentClientId !== userClientId
/** Creates the default remote cursor element from awareness user details. */
export const defaultCursorBuilder = (user: CursorUser) => {
  const cursor = document.createElement('span')

  cursor.classList.add('ProseMirror-yjs-cursor')
  cursor.setAttribute('style', `border-color: ${user.color}`)

  const userDiv = document.createElement('div')

  userDiv.setAttribute('style', `background-color: ${user.color}`)
  userDiv.insertBefore(document.createTextNode(user.name), null)

  const nonbreakingSpace1 = document.createTextNode('\u2060')
  const nonbreakingSpace2 = document.createTextNode('\u2060')

  cursor.insertBefore(nonbreakingSpace1, null)
  cursor.insertBefore(userDiv, null)
  cursor.insertBefore(nonbreakingSpace2, null)

  return cursor
}
/** Creates the default decoration attributes for a remote selection. */
export const defaultSelectionBuilder = (user: CursorUser) => {
  return {
    style: `background-color: ${user.color}70`,
    class: 'ProseMirror-yjs-selection',
  }
}

// Positions cannot be mapped while the editor skips shared content
const getMappableSyncState = (state: EditorState) => {
  const ystate = ySyncPluginKey.getState(state)

  return ystate?.binding && ystate.binding.invalidContentError === null ? ystate : null
}

const rxValidColor = /^#[0-9a-fA-F]{6}$/
const hasCursorUser = (user: Partial<CursorUser>): user is CursorUser =>
  typeof user.name === 'string' && typeof user.color === 'string'
export const createDecorations = (
  state: EditorState,
  awareness: Awareness,
  awarenessFilter: NonNullable<CursorPluginOptions['awarenessStateFilter']>,
  createCursor: (user: CursorUser, clientId: number) => Element,
  createSelection: NonNullable<CursorPluginOptions['selectionBuilder']>,
): DecorationSet => {
  const ystate = getMappableSyncState(state)

  if (ystate == null || ystate.doc == null) {
    return DecorationSet.create(state.doc, [])
  }

  const y = ystate.doc
  const decorations: Decoration[] = []

  if (ystate.snapshot != null || ystate.prevSnapshot != null || ystate.binding.mapping.size === 0) {
    return DecorationSet.create(state.doc, [])
  }

  awareness.getStates().forEach((aw: CursorAwarenessState, clientId) => {
    if (!awarenessFilter(y.clientID, clientId, aw)) {
      return
    }

    if (aw && aw.cursor != null) {
      const user = { ...aw.user }

      if (user.color == null) {
        user.color = '#ffa500'
      } else if (!rxValidColor.test(user.color)) {
        console.warn('A user uses an unsupported color format', user)
      }

      if (user.name == null) {
        user.name = `User: ${clientId}`
      }

      if (!hasCursorUser(user)) {
        return
      }

      let anchor = relativePositionToAbsolutePosition(
        y,
        ystate.type,
        Y.createRelativePositionFromJSON(aw.cursor.anchor),
        ystate.binding.mapping,
      )
      let head = relativePositionToAbsolutePosition(
        y,
        ystate.type,
        Y.createRelativePositionFromJSON(aw.cursor.head),
        ystate.binding.mapping,
      )

      if (anchor !== null && head !== null) {
        const maxsize = math.max(state.doc.content.size - 1, 0)

        anchor = math.min(anchor, maxsize)
        head = math.min(head, maxsize)
        decorations.push(
          Decoration.widget(head, () => createCursor(user, clientId), {
            key: clientId + '',
            side: 10,
          }),
        )

        const from = math.min(anchor, head)
        const to = math.max(anchor, head)

        decorations.push(
          Decoration.inline(from, to, createSelection(user, clientId), {
            inclusiveEnd: true,
            inclusiveStart: false,
          }),
        )
      }
    }
  })

  return DecorationSet.create(state.doc, decorations)
}

const isSameSelection = (
  cursor: CursorAwarenessSelection | null | undefined,
  selection: CursorAwarenessSelection,
) =>
  cursor != null &&
  Y.compareRelativePositions(
    Y.createRelativePositionFromJSON(cursor.anchor),
    Y.createRelativePositionFromJSON(selection.anchor),
  ) &&
  Y.compareRelativePositions(
    Y.createRelativePositionFromJSON(cursor.head),
    Y.createRelativePositionFromJSON(selection.head),
  )

/** Renders remote cursors and publishes the local selection through awareness. */
export const yCursorPlugin = (
  awareness: Awareness,
  {
    awarenessStateFilter = defaultAwarenessStateFilter,
    cursorBuilder = defaultCursorBuilder,
    selectionBuilder = defaultSelectionBuilder,
    getSelection = state => state.selection,
  }: CursorPluginOptions = {},
  cursorStateField: string = 'cursor',
): Plugin<DecorationSet> => {
  if (cursorStateField === 'lastSelection') {
    throw new Error('yCursorPlugin: "lastSelection" is reserved and cannot be the cursor field')
  }

  return new Plugin<DecorationSet>({
    key: yCursorPluginKey,
    state: {
      init(_, state) {
        return createDecorations(
          state,
          awareness,
          awarenessStateFilter,
          cursorBuilder,
          selectionBuilder,
        )
      },
      apply(tr, prevState, oldState, newState) {
        const ystate = ySyncPluginKey.getState(newState)
        const yCursorState = tr.getMeta(yCursorPluginKey)
        const isRemoteChange = ystate && ystate.isChangeOrigin

        if (tr.docChanged && !isRemoteChange && isStructuralTransaction(tr, oldState.doc)) {
          return DecorationSet.empty
        }

        if (isRemoteChange || (yCursorState && yCursorState.awarenessUpdated)) {
          return createDecorations(
            newState,
            awareness,
            awarenessStateFilter,
            cursorBuilder,
            selectionBuilder,
          )
        }

        if (tr.docChanged) {
          return prevState.map(tr.mapping, tr.doc)
        }

        return prevState
      },
    },
    props: {
      decorations: state => {
        return yCursorPluginKey.getState(state) ?? DecorationSet.empty
      },
    },
    view: view => {
      const syncType = ySyncPluginKey.getState(view.state)?.type
      // Only root fragments have a field name the server can address.
      const field = syncType && syncType._item === null ? Y.findRootTypeKey(syncType) : undefined
      // The cursor this view published, so only its owner clears it.
      let publishedCursor: CursorAwarenessSelection | null = null
      let publishedEntry: CursorAwarenessLastSelection | null = null

      const awarenessListener = ({ added, updated, removed }: AwarenessChange) => {
        if (view.isDestroyed) {
          return
        }

        const onlyLocalChanged = [...added, ...updated, ...removed].every(
          id => id === awareness.clientID,
        )
        // The default filter always hides our own cursor; a custom one may depend on our state
        const localCursorAlwaysHidden =
          awarenessStateFilter === defaultAwarenessStateFilter &&
          ySyncPluginKey.getState(view.state)?.doc.clientID === awareness.clientID

        if (onlyLocalChanged && localCursorAlwaysHidden) {
          return
        }

        setMeta(view, yCursorPluginKey, { awarenessUpdated: true })
      }
      // Write the cursor and its field entry in one update to avoid extra messages.
      const publish = (
        current: CursorAwarenessState,
        selection: CursorAwarenessSelection,
        focused: boolean,
        cursor: CursorAwarenessSelection | null | undefined,
      ) => {
        if (field === undefined || typeof awareness.setLocalState !== 'function') {
          if (cursor !== current[cursorStateField]) {
            awareness.setLocalStateField(cursorStateField, cursor)
          }
          return
        }
        publishedEntry = { ...selection, time: Date.now(), focused }
        awareness.setLocalState({
          ...current,
          [cursorStateField]: cursor,
          lastSelection: {
            ...current.lastSelection,
            [field]: publishedEntry,
          },
        })
      }
      const releaseCursor = (current: CursorAwarenessState) => {
        if (publishedCursor === null) return
        const cursor = current[cursorStateField] as CursorAwarenessState['cursor']
        const ownsCursor = cursor === publishedCursor
        const ownsEntry = field !== undefined && current.lastSelection?.[field] === publishedEntry
        if (ownsEntry) {
          publish(current, publishedCursor, false, ownsCursor ? null : cursor)
        } else if (ownsCursor) {
          awareness.setLocalStateField(cursorStateField, null)
        }
        publishedCursor = null
        publishedEntry = null
      }
      const updateCursorInfo = (editorView: EditorView) => {
        const ystate = getMappableSyncState(editorView.state)

        if (!ystate) {
          // Peers should not see a cursor this user can no longer move
          const localState: CursorAwarenessState | null = awareness.getLocalState()
          if (localState !== null) releaseCursor(localState)
          return
        }

        const localState: CursorAwarenessState | null = awareness.getLocalState()
        // Presence was disabled by the app
        if (localState === null) return
        const current: CursorAwarenessState = localState || {}

        if (!editorView.hasFocus()) {
          releaseCursor(current)
          return
        }

        const selection = getSelection(editorView.state)
        const anchor: Y.RelativePosition = absolutePositionToRelativePosition(
          selection.anchor,
          ystate.type,
          ystate.binding.mapping,
        )
        const head: Y.RelativePosition = absolutePositionToRelativePosition(
          selection.head,
          ystate.type,
          ystate.binding.mapping,
        )
        const cursor = current[cursorStateField] as CursorAwarenessState['cursor']
        if (cursor === publishedCursor && isSameSelection(cursor, { anchor, head })) return

        publishedCursor = { anchor, head }
        publish(current, publishedCursor, true, publishedCursor)
      }
      const redrawClearedCursors = (editorView: EditorView, prevState: EditorState) => {
        const cleared =
          yCursorPluginKey.getState(prevState) !== DecorationSet.empty &&
          yCursorPluginKey.getState(editorView.state) === DecorationSet.empty

        // Structural edits clear the cursors until the Yjs mapping is updated
        if (cleared && editorView.state.doc !== prevState.doc) {
          setMeta(editorView, yCursorPluginKey, { awarenessUpdated: true })
        }
      }
      const hasMappedContent = (editorView: EditorView) =>
        (getMappableSyncState(editorView.state)?.binding.mapping.size ?? 0) > 0
      let mappedContent = hasMappedContent(view)
      const redrawWhenContentMapped = (editorView: EditorView) => {
        const wasEmpty = !mappedContent
        mappedContent = hasMappedContent(editorView)

        // Cursors cannot be placed in an empty document
        if (wasEmpty && mappedContent) {
          setMeta(editorView, yCursorPluginKey, { awarenessUpdated: true })
        }
      }
      const onFocusChange = () => updateCursorInfo(view)

      awareness.on('change', awarenessListener)
      view.dom.addEventListener('focusin', onFocusChange)
      view.dom.addEventListener('focusout', onFocusChange)

      return {
        update: (editorView, prevState) => {
          redrawClearedCursors(editorView, prevState)
          redrawWhenContentMapped(editorView)
          updateCursorInfo(editorView)
        },
        destroy: () => {
          view.dom.removeEventListener('focusin', onFocusChange)
          view.dom.removeEventListener('focusout', onFocusChange)
          awareness.off('change', awarenessListener)
          if (publishedCursor === null) return
          const localState: CursorAwarenessState | null = awareness.getLocalState()
          if (localState !== null) releaseCursor(localState)
        },
      }
    },
  })
}
