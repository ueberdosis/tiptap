import type { Editor } from '@tiptap/core'
import { circularDeepEqual } from 'fast-equals'
import { useCallback, useDebugValue, useEffect, useLayoutEffect, useState } from 'react'
import { useSyncExternalStoreWithSelector } from 'use-sync-external-store/shim/with-selector.js'

import { useEditorContext } from './Context.js'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export type EditorStateSnapshot<TEditor extends Editor | null = Editor | null> = {
  editor: TEditor
  transactionNumber: number
}

export type UseEditorStateOptions<
  TSelectorResult,
  TEditor extends Editor | null = Editor | null,
> = {
  /**
   * The editor instance. When omitted, reads from the nearest `<EditorView>`.
   */
  editor?: TEditor
  /**
   * A selector function to determine the value to compare for re-rendering.
   */
  selector: (context: EditorStateSnapshot<TEditor>) => TSelectorResult
  /**
   * A custom equality function to determine if the component should re-render.
   * @default `circularDeepEqual` from `fast-equals`
   */
  equalityFn?: (a: TSelectorResult, b: TSelectorResult | null) => boolean
}

class EditorStateManager<TEditor extends Editor | null = Editor | null> {
  private transactionNumber = 0

  private committedEditor: Editor | null

  private snapshots = new WeakMap<Editor, EditorStateSnapshot<TEditor>>()

  private nullSnapshot: EditorStateSnapshot<TEditor>

  private subscribers = new Set<() => void>()

  constructor(initialEditor: TEditor) {
    this.committedEditor = initialEditor
    this.nullSnapshot = { editor: null as TEditor, transactionNumber: 0 }

    if (initialEditor) {
      this.snapshots.set(initialEditor, { editor: initialEditor, transactionNumber: 0 })
    }

    this.getSnapshot = this.getSnapshot.bind(this)
    this.watch = this.watch.bind(this)
    this.subscribe = this.subscribe.bind(this)
  }

  getSnapshot(editor: TEditor): EditorStateSnapshot<TEditor> {
    if (!editor) {
      return this.nullSnapshot
    }

    let snapshot = this.snapshots.get(editor)

    if (!snapshot) {
      snapshot = { editor, transactionNumber: 0 }
      this.snapshots.set(editor, snapshot)
    }

    return snapshot
  }

  private bumpSnapshot(editor: Editor | null) {
    this.transactionNumber += 1

    if (editor) {
      this.snapshots.set(editor, {
        editor: editor as TEditor,
        transactionNumber: this.transactionNumber,
      })
    } else {
      this.nullSnapshot = {
        editor: null as TEditor,
        transactionNumber: this.transactionNumber,
      }
    }
  }

  subscribe(callback: () => void): () => void {
    this.subscribers.add(callback)

    return () => {
      this.subscribers.delete(callback)
    }
  }

  watch(nextEditor: Editor | null): undefined | (() => void) {
    const editorChanged = this.committedEditor !== nextEditor

    this.committedEditor = nextEditor

    if (editorChanged) {
      this.bumpSnapshot(nextEditor)
      this.subscribers.forEach(callback => callback())
    }

    if (nextEditor) {
      // Changes can emit both `transaction` and `update`, so notify only once
      let lastTransaction: unknown
      const fn = (props?: { transaction?: unknown }) => {
        if (props?.transaction !== undefined && props.transaction === lastTransaction) {
          return
        }
        lastTransaction = props?.transaction

        this.bumpSnapshot(nextEditor)
        this.subscribers.forEach(callback => callback())
      }

      nextEditor.on('transaction', fn)
      nextEditor.on('update', fn)

      return () => {
        nextEditor.off('transaction', fn)
        nextEditor.off('update', fn)
      }
    }

    return undefined
  }
}

/**
 * Subscribe to a slice of editor state and re-render only when the selected value changes.
 * @param options Selector configuration and optional explicit `editor` instance.
 * @returns The memoized result returned by `options.selector`.
 * @example
 * ```tsx
 * const isBold = useEditorState({
 *   selector: ({ editor }) => editor?.isActive('bold') ?? false,
 * })
 * ```
 */
export function useEditorState<TSelectorResult>(
  options: UseEditorStateOptions<TSelectorResult, Editor> & { editor: Editor },
): TSelectorResult

/**
 * Subscribe to a slice of editor state and re-render only when the selected value changes.
 * @param options Selector configuration and optional explicit `editor` instance.
 * @returns The memoized result returned by `options.selector`.
 * @example
 * ```tsx
 * const isBold = useEditorState({
 *   selector: ({ editor }) => editor?.isActive('bold') ?? false,
 * })
 * ```
 */
export function useEditorState<TSelectorResult>(
  options: UseEditorStateOptions<TSelectorResult, Editor | null>,
): TSelectorResult

export function useEditorState<TSelectorResult>(
  options:
    | (UseEditorStateOptions<TSelectorResult, Editor> & { editor: Editor })
    | UseEditorStateOptions<TSelectorResult, Editor | null>,
): TSelectorResult {
  const { editor: contextEditor } = useEditorContext()
  const resolvedEditor = options.editor === undefined ? contextEditor : options.editor
  const [editorStateManager] = useState(() => new EditorStateManager(resolvedEditor))

  const getSnapshot = useCallback(
    () => editorStateManager.getSnapshot(resolvedEditor),
    [editorStateManager, resolvedEditor],
  )

  const selectedState = useSyncExternalStoreWithSelector(
    editorStateManager.subscribe,
    getSnapshot,
    getSnapshot,
    options.selector as UseEditorStateOptions<TSelectorResult, Editor | null>['selector'],
    options.equalityFn ?? circularDeepEqual,
  )

  useIsomorphicLayoutEffect(() => {
    return editorStateManager.watch(resolvedEditor)
  }, [resolvedEditor, editorStateManager])

  useDebugValue(selectedState)

  return selectedState
}
