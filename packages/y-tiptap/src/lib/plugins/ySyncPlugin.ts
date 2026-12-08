import type { Node as PMNode } from 'prosemirror-model'
import { getSyncPluginState } from './getSyncPluginState.js'
import type { ColorDef } from '../../types/ColorDef.js'
import type { SyncPluginOptions } from '../../types/SyncPluginOptions.js'
import type { SyncPluginState } from '../../types/SyncPluginState.js'
import type { Transaction } from 'prosemirror-state'
import { Plugin } from 'prosemirror-state'
import { ySyncPluginKey, yUndoPluginKey } from './keys.js'
import * as Y from 'yjs'
import * as eventloop from 'lib0/eventloop'
import { ProsemirrorBinding } from '../utils/binding/ProsemirrorBinding.js'
import { clearPositionMigrations } from '../utils/positions/clearPositionMigrations.js'

const defaultColors: ColorDef[] = [{ light: '#ecd44433', dark: '#ecd444' }]
/** Binds a Yjs XML fragment to the editor document. The fragment must belong to a Yjs document. */
export const ySyncPlugin = (
  yXmlFragment: Y.XmlFragment,
  {
    colors = defaultColors,
    colorMapping = new Map(),
    permanentUserData = null,
    onFirstRender = () => {},
    mapping,
    onInvalidContent,
  }: SyncPluginOptions = {},
) => {
  let initialContentChanged = false
  const binding = new ProsemirrorBinding(yXmlFragment, mapping, onInvalidContent)
  // The last document synced with Yjs, kept for a view re-created in the same tick
  let syncedDoc: PMNode | null = null
  // The document built from the last Yjs change
  let docFromYjs: PMNode | null = null
  const rememberDocFromYjs = (tr: Transaction) => {
    if (tr.getMeta(ySyncPluginKey)?.isChangeOrigin) {
      docFromYjs = tr.doc
    }
  }
  const forgetSyncedDoc = () => {
    syncedDoc = null
    binding.doc.off('afterTransaction', forgetSyncedDoc)
  }
  const forgetSyncedDocIfDetached = () => {
    if (binding.prosemirrorView == null) {
      forgetSyncedDoc()
    }
  }
  const localChanges = new WeakMap<PMNode, readonly Transaction[]>()
  const rememberLocalChange = (transaction: Transaction, remote: boolean) => {
    if (!transaction.docChanged || remote) {
      return
    }
    const earlier =
      transaction.getMeta('appendedTransaction') && localChanges.get(transaction.before)
    localChanges.set(transaction.doc, earlier ? [...earlier, transaction] : [transaction])
  }
  const plugin = new Plugin<SyncPluginState>({
    // Keep local changes out while the editor cannot show all shared content
    filterTransaction: transaction =>
      binding.invalidContentError === null ||
      !transaction.docChanged ||
      transaction.getMeta(ySyncPluginKey) !== undefined,
    props: {
      editable: state => {
        const syncState = getSyncPluginState(state)

        return (
          binding.invalidContentError === null &&
          syncState.snapshot == null &&
          syncState.prevSnapshot == null
        )
      },
    },
    key: ySyncPluginKey,
    state: {
      init: (_initargs, _state) => {
        return {
          type: yXmlFragment,
          doc: binding.doc,
          binding,
          snapshot: null,
          prevSnapshot: null,
          isChangeOrigin: false,
          isUndoRedoOperation: false,
          addToHistory: true,
          colors,
          colorMapping,
          permanentUserData,
        }
      },
      apply: (tr, pluginState) => {
        const change: Partial<SyncPluginState> | undefined = tr.getMeta(ySyncPluginKey)

        if (change !== undefined) {
          pluginState = Object.assign({}, pluginState, change)
        }

        if (tr.docChanged) {
          pluginState.addToHistory = tr.getMeta('addToHistory') !== false
        }

        pluginState.isChangeOrigin = change !== undefined && !!change.isChangeOrigin
        rememberDocFromYjs(tr)
        pluginState.isUndoRedoOperation =
          change !== undefined && !!change.isChangeOrigin && !!change.isUndoRedoOperation

        rememberLocalChange(tr, pluginState.isChangeOrigin)

        if (
          binding.prosemirrorView === null ||
          change === undefined ||
          (change.snapshot == null && change.prevSnapshot == null)
        ) {
          return pluginState
        }

        eventloop.timeout(0, () => {
          if (binding.prosemirrorView == null) {
            return
          }

          if (change.restore == null) {
            binding._renderSnapshot(change.snapshot, change.prevSnapshot, pluginState)
            return
          }

          // A restore cannot be saved while shared content is invalid
          if (binding.invalidContentError !== null) {
            binding.unrenderSnapshot()
            return
          }

          binding._renderSnapshot(change.snapshot, change.snapshot, pluginState)
          binding.mux(() => {
            const activeView = binding.prosemirrorView

            if (!activeView) {
              return
            }

            activeView.dispatch(
              binding._tr.setMeta(ySyncPluginKey, {
                restore: false,
                snapshot: null,
                prevSnapshot: null,
                isChangeOrigin: true,
              }),
            )
            binding._prosemirrorChanged(activeView.state.doc)
          })
        })

        return pluginState
      },
    },
    view: view => {
      const clearMigrations = (transaction: Y.Transaction) =>
        clearPositionMigrations(binding.doc, transaction)
      clearPositionMigrations(binding.doc)
      binding.doc.on('afterTransaction', clearMigrations)
      binding.doc.off('afterTransaction', forgetSyncedDoc)
      binding.initView(view)

      // Reconfiguring the state recreates this view on the same document, whose nodes are still mapped
      if (mapping == null && view.state.doc !== syncedDoc) {
        binding._forceRerender()
      }

      // A change appended while mounting never reached Yjs, so the next view must reload
      const isSynced = view.state.doc === syncedDoc || view.state.doc === docFromYjs
      syncedDoc = isSynced ? view.state.doc : null

      onFirstRender()

      return {
        update: (_, previousState) => {
          const pluginState = getSyncPluginState(view.state)

          if (pluginState.snapshot != null || pluginState.prevSnapshot != null) {
            syncedDoc = null
            return
          }

          syncedDoc = view.state.doc
          const emptyDocument = view.state.doc.type.createAndFill()

          if (!emptyDocument) {
            throw new Error('The schema cannot create an empty document')
          }

          // Avoid writing the schema's placeholder document before shared content arrives.
          if (
            !initialContentChanged &&
            view.state.doc.content.findDiffStart(emptyDocument.content) === null
          ) {
            return
          }

          initialContentChanged = true

          if (pluginState.addToHistory === false && !pluginState.isChangeOrigin) {
            const yUndoPluginState = yUndoPluginKey.getState(view.state)
            const um = yUndoPluginState && yUndoPluginState.undoManager

            if (um) {
              um.stopCapturing()
            }
          }

          binding.mux(
            () => {
              pluginState.doc.transact(tr => {
                tr.meta.set('addToHistory', pluginState.addToHistory)
                const document = view.state.doc
                const changes = localChanges.get(document)
                localChanges.delete(document)
                binding._prosemirrorChanged(
                  document,
                  changes?.[0].before === previousState.doc ? changes : undefined,
                )
              }, ySyncPluginKey)
            },
            () => {
              // A change appended to a Yjs change never reached Yjs, so the next view must reload
              if (view.state.doc !== docFromYjs) {
                syncedDoc = null
              }
            },
          )
        },
        destroy: () => {
          binding.doc.off('afterTransaction', clearMigrations)
          binding.destroy()
          // ProseMirror already holds the next state here, so keep the doc from the last update
          binding.doc.on('afterTransaction', forgetSyncedDoc)
          // Drop it after this tick so a destroyed editor releases the Y.Doc
          queueMicrotask(forgetSyncedDocIfDetached)
        },
      }
    },
  })

  return plugin
}
