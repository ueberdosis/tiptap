import type { Editor } from '@tiptap/core'
import { circularDeepEqual } from 'fast-equals'
import { useDebugValue, useEffect, useLayoutEffect, useState } from 'react'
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

  private lastTransactionNumber = 0

  private lastSnapshot: EditorStateSnapshot<TEditor>

  private editor: TEditor

  private subscribers = new Set<() => void>()

  constructor(initialEditor: TEditor) {
    this.editor = initialEditor
    this.lastSnapshot = { editor: initialEditor, transactionNumber: 0 }

    this.getSnapshot = this.getSnapshot.bind(this)
    this.getServerSnapshot = this.getServerSnapshot.bind(this)
    this.watch = this.watch.bind(this)
    this.subscribe = this.subscribe.bind(this)
  }

  /**
   * Keep the target editor in sync during render without notifying subscribers,
   * so selectors never see a stale or destroyed editor instance.
   */
  syncEditor(nextEditor: Editor | null): void {
    this.editor = nextEditor as TEditor
  }

  getSnapshot(): EditorStateSnapshot<TEditor> {
    if (
      this.transactionNumber === this.lastTransactionNumber &&
      this.lastSnapshot.editor === this.editor
    ) {
      return this.lastSnapshot
    }

    if (this.lastSnapshot.editor !== this.editor) {
      this.transactionNumber += 1
    }

    this.lastTransactionNumber = this.transactionNumber
    this.lastSnapshot = { editor: this.editor, transactionNumber: this.transactionNumber }

    return this.lastSnapshot
  }

  getServerSnapshot(): EditorStateSnapshot<TEditor> {
    return this.getSnapshot()
  }

  subscribe(callback: () => void): () => void {
    this.subscribers.add(callback)

    return () => {
      this.subscribers.delete(callback)
    }
  }

  watch(nextEditor: Editor | null): undefined | (() => void) {
    const editorChanged = this.editor !== nextEditor

    this.editor = nextEditor as TEditor

    if (editorChanged) {
      this.transactionNumber += 1
      this.subscribers.forEach(callback => callback())
    }

    if (this.editor) {
      // Changes can emit both `transaction` and `update`, so notify only once
      let lastTransaction: unknown
      const fn = (props?: { transaction?: unknown }) => {
        if (props?.transaction !== undefined && props.transaction === lastTransaction) {
          return
        }
        lastTransaction = props?.transaction

        this.transactionNumber += 1
        this.subscribers.forEach(callback => callback())
      }

      const currentEditor = this.editor

      currentEditor.on('transaction', fn)
      currentEditor.on('update', fn)

      return () => {
        currentEditor.off('transaction', fn)
        currentEditor.off('update', fn)
      }
    }

    return undefined
  }
}

/**
 * Subscribe to a slice of editor state and re-render only when the selected value changes.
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

  editorStateManager.syncEditor(resolvedEditor)

  const selectedState = useSyncExternalStoreWithSelector(
    editorStateManager.subscribe,
    editorStateManager.getSnapshot,
    editorStateManager.getServerSnapshot,
    options.selector as UseEditorStateOptions<TSelectorResult, Editor | null>['selector'],
    options.equalityFn ?? circularDeepEqual,
  )

  useIsomorphicLayoutEffect(() => {
    return editorStateManager.watch(resolvedEditor)
  }, [resolvedEditor, editorStateManager])

  useDebugValue(selectedState)

  return selectedState
}
