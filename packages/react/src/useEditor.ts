import {
  type EditorOptions,
  type EditorRuntimeOptions,
  Editor,
  getEditorRuntimeOptions,
} from '@tiptap/core'
import type { DependencyList, MutableRefObject } from 'react'
import { useDebugValue, useEffect, useRef, useState } from 'react'
import { useSyncExternalStore } from 'use-sync-external-store/shim/index.js'

import { ReactProseMirror } from './ReactProseMirrorExtension.js'
import { useEditorState } from './useEditorState.js'

const isDev = typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production'

/**
 * The options for the `useEditor` hook.
 */
export type UseEditorOptions = Partial<EditorOptions> & {
  /**
   * Whether to create the editor instance on the first render.
   * @default true
   */
  immediatelyRender?: boolean
  /**
   * Whether to re-render the calling component on each transaction.
   * @default false
   */
  shouldRerenderOnTransaction?: boolean
}

class EditorInstanceManager {
  private editor: Editor | null = null

  private options: MutableRefObject<UseEditorOptions>

  private subscriptions = new Set<() => void>()

  private scheduledDestructionTimeout: ReturnType<typeof setTimeout> | undefined

  private isComponentMounted = false

  private previousDeps: DependencyList | null = null

  public instanceId = ''

  constructor(options: MutableRefObject<UseEditorOptions>) {
    this.options = options
    this.subscriptions = new Set()
    this.setEditor(this.getInitialEditor())

    if (typeof window !== 'undefined') {
      this.scheduleDestroy()
    }

    this.getEditor = this.getEditor.bind(this)
    this.getServerSnapshot = this.getServerSnapshot.bind(this)
    this.subscribe = this.subscribe.bind(this)
    this.refreshEditorInstance = this.refreshEditorInstance.bind(this)
    this.scheduleDestroy = this.scheduleDestroy.bind(this)
    this.onRender = this.onRender.bind(this)
    this.createEditor = this.createEditor.bind(this)
  }

  private setEditor(editor: Editor | null) {
    this.editor = editor
    this.instanceId = Math.random().toString(36).slice(2, 9)
    this.subscriptions.forEach(cb => cb())
  }

  private getInitialEditor() {
    const isSSR = typeof window === 'undefined'
    const isNext = !isSSR && Boolean((window as unknown as { next?: unknown }).next)
    const explicit = this.options.current.immediatelyRender
    let immediatelyRender = explicit ?? true

    if (isSSR) {
      if (immediatelyRender && isDev) {
        console.warn(
          'SSR detected. `immediatelyRender` has been set to false to avoid hydration mismatches',
        )
      }
      immediatelyRender = false
    } else if (isNext && explicit === undefined) {
      immediatelyRender = false
      if (isDev) {
        console.warn(
          'Next.js detected. `immediatelyRender` defaults to false to avoid hydration mismatches. Pass `immediatelyRender: true` explicitly if you are rendering the editor only on the client.',
        )
      }
    }

    return immediatelyRender ? this.createEditor() : null
  }

  private getRuntimeOptions(): Partial<EditorRuntimeOptions> {
    return {
      ...getEditorRuntimeOptions(this.options.current),
      onBeforeCreate: (...args) => this.options.current.onBeforeCreate?.(...args),
      onBlur: (...args) => this.options.current.onBlur?.(...args),
      onCreate: (...args) => this.options.current.onCreate?.(...args),
      onDestroy: (...args) => this.options.current.onDestroy?.(...args),
      onFocus: (...args) => this.options.current.onFocus?.(...args),
      onSelectionUpdate: (...args) => this.options.current.onSelectionUpdate?.(...args),
      onTransaction: (...args) => this.options.current.onTransaction?.(...args),
      onUpdate: (...args) => this.options.current.onUpdate?.(...args),
      onContentError: (...args) => this.options.current.onContentError?.(...args),
      onDrop: (...args) => this.options.current.onDrop?.(...args),
      onPaste: (...args) => this.options.current.onPaste?.(...args),
      onDelete: (...args) => this.options.current.onDelete?.(...args),
      onMount: (...args) => this.options.current.onMount?.(...args),
      onUnmount: (...args) => this.options.current.onUnmount?.(...args),
    }
  }

  private createEditor(): Editor {
    const userExtensions = this.options.current.extensions ?? []
    const hasReactProseMirror = userExtensions.some(
      extension => extension?.name === ReactProseMirror.name,
    )
    const extensions = hasReactProseMirror ? userExtensions : [...userExtensions, ReactProseMirror]

    const editor = new Editor({
      element: null,
      ...this.options.current,
      extensions,
      ...this.getRuntimeOptions(),
    })

    editor.configurePlugins()

    return editor
  }

  getEditor(): Editor | null {
    return this.editor
  }

  getServerSnapshot(): Editor | null {
    return this.editor
  }

  subscribe(onStoreChange: () => void) {
    this.subscriptions.add(onStoreChange)

    return () => {
      this.subscriptions.delete(onStoreChange)
    }
  }

  static compareOptions(a: UseEditorOptions, b: UseEditorOptions) {
    return Object.entries(getEditorRuntimeOptions(a)).every(
      ([key, value]) => key.startsWith('on') || value === Reflect.get(b, key),
    )
  }

  onRender(deps: DependencyList) {
    return () => {
      this.isComponentMounted = true
      clearTimeout(this.scheduledDestructionTimeout)

      if (this.editor && !this.editor.isDestroyed && deps.length === 0) {
        if (!EditorInstanceManager.compareOptions(this.options.current, this.editor.options)) {
          this.editor.setOptions({
            ...this.getRuntimeOptions(),
            editable: this.editor.isEditable,
          })
        }
      } else {
        this.refreshEditorInstance(deps)
      }

      return () => {
        this.isComponentMounted = false
        this.scheduleDestroy()
      }
    }
  }

  private refreshEditorInstance(deps: DependencyList) {
    if (this.editor && !this.editor.isDestroyed) {
      if (this.previousDeps === null) {
        this.previousDeps = deps
        return
      }
      const depsAreEqual =
        this.previousDeps.length === deps.length &&
        this.previousDeps.every((dep, index) => dep === deps[index])

      if (depsAreEqual) {
        return
      }
    }

    if (this.editor && !this.editor.isDestroyed) {
      this.editor.destroy()
    }

    this.setEditor(this.createEditor())
    this.previousDeps = deps
  }

  private scheduleDestroy() {
    const currentInstanceId = this.instanceId
    const currentEditor = this.editor

    // Defer destruction by one tick so React StrictMode remounts reuse the instance.
    this.scheduledDestructionTimeout = setTimeout(() => {
      if (this.isComponentMounted && this.instanceId === currentInstanceId) {
        if (currentEditor) {
          currentEditor.setOptions(this.getRuntimeOptions())
        }
        return
      }
      if (currentEditor && !currentEditor.isDestroyed) {
        currentEditor.destroy()
        if (this.instanceId === currentInstanceId) {
          this.setEditor(null)
        }
      }
    }, 1)
  }
}

/**
 * Creates and manages a Tiptap editor instance for React.
 * @param options The editor options
 * @param deps The dependencies to watch for recreating the editor
 * @returns The editor instance (or `null` when `immediatelyRender` is `false`)
 * @example const editor = useEditor({ extensions: [...] })
 */
export function useEditor(
  options: UseEditorOptions & { immediatelyRender: false },
  deps?: DependencyList,
): Editor | null

/**
 * Creates and manages a Tiptap editor instance for React.
 * @param options The editor options
 * @param deps The dependencies to watch for recreating the editor
 * @returns The editor instance
 * @example const editor = useEditor({ extensions: [...] })
 */
export function useEditor(options?: UseEditorOptions, deps?: DependencyList): Editor

export function useEditor(
  options: UseEditorOptions = {},
  deps: DependencyList = [],
): Editor | null {
  const mostRecentOptions = useRef(options)

  mostRecentOptions.current = options

  const [instanceManager] = useState(() => new EditorInstanceManager(mostRecentOptions))

  const editor = useSyncExternalStore(
    instanceManager.subscribe,
    instanceManager.getEditor,
    instanceManager.getServerSnapshot,
  )

  useDebugValue(editor)

  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(instanceManager.onRender(deps))

  useEditorState({
    editor,
    selector: ({ transactionNumber }) => {
      if (
        options.shouldRerenderOnTransaction === false ||
        options.shouldRerenderOnTransaction === undefined
      ) {
        return null
      }

      if (options.immediatelyRender && transactionNumber === 0) {
        return 0
      }

      return transactionNumber + 1
    },
  })

  return editor
}
