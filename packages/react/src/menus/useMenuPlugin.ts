import type { Editor } from '@tiptap/core'
import type { Plugin, PluginKey } from '@tiptap/pm/state'
import { useEditorContext } from '@tiptap/react'
import type { ForwardedRef, HTMLAttributes } from 'react'
import { useEffect, useRef, useState } from 'react'

import { getAutoPluginKey } from './getAutoPluginKey.js'
import { useMenuElementProps } from './useMenuElementProps.js'

interface UseMenuPluginOptions<TPluginProps extends { pluginKey: PluginKey | string }> {
  componentName: string
  defaultKeyPrefix: string
  pluginKey?: PluginKey | string
  editor?: Editor | null
  pluginProps: Omit<TPluginProps, 'pluginKey'>
  restProps: HTMLAttributes<HTMLDivElement>
  forwardedRef: ForwardedRef<HTMLDivElement>
  createPlugin: (options: TPluginProps & { editor: Editor; element: HTMLDivElement }) => Plugin
}

function areShallowEqual(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)

  if (keysA.length !== keysB.length) {
    return false
  }

  return keysA.every(key => Object.is(a[key], b[key]))
}

function assignForwardedRef(ref: ForwardedRef<HTMLDivElement>, element: HTMLDivElement | null) {
  if (typeof ref === 'function') {
    ref(element)
  } else if (ref) {
    ref.current = element
  }
}

export function useMenuPlugin<TPluginProps extends { pluginKey: PluginKey | string }>({
  componentName,
  defaultKeyPrefix,
  pluginKey,
  editor,
  pluginProps,
  restProps,
  forwardedRef,
  createPlugin,
}: UseMenuPluginOptions<TPluginProps>): HTMLDivElement | null {
  const menuElRef = useRef<HTMLDivElement | null>(null)
  const removalFrameRef = useRef<number | null>(null)
  // Create the portal container after mount so SSR and initial hydration stay portal-free.
  const [menuEl, setMenuEl] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (typeof document === 'undefined') {
      return
    }

    if (!menuElRef.current) {
      menuElRef.current = document.createElement('div')
    }

    setMenuEl(menuElRef.current)
  }, [])

  const [resolvedPluginKey] = useState<PluginKey | string>(() =>
    getAutoPluginKey(pluginKey, defaultKeyPrefix),
  )

  useMenuElementProps(menuEl, restProps)

  useEffect(() => {
    assignForwardedRef(forwardedRef, menuEl)

    return () => {
      assignForwardedRef(forwardedRef, null)
    }
  }, [forwardedRef, menuEl])

  const { editor: currentEditor } = useEditorContext()
  const pluginEditor = editor || currentEditor

  const fullPluginProps = {
    ...pluginProps,
    pluginKey: resolvedPluginKey,
  } as TPluginProps

  const pluginPropsRef = useRef(fullPluginProps)
  pluginPropsRef.current = fullPluginProps

  const createPluginRef = useRef(createPlugin)
  createPluginRef.current = createPlugin

  const [pluginInitialized, setPluginInitialized] = useState(false)
  const lastDispatchedPropsRef = useRef<TPluginProps | null>(null)

  useEffect(() => {
    const element = menuEl

    if (!element || pluginEditor?.isDestroyed) {
      return
    }

    if (!pluginEditor) {
      console.warn(
        `${componentName} component is not rendered inside of an editor component or does not have editor prop.`,
      )
      return
    }

    if (removalFrameRef.current !== null) {
      window.cancelAnimationFrame(removalFrameRef.current)
      removalFrameRef.current = null
    }

    element.style.visibility = 'hidden'
    element.style.position = 'absolute'

    const plugin = createPluginRef.current({
      ...pluginPropsRef.current,
      editor: pluginEditor,
      element,
    })

    pluginEditor.registerPlugin(plugin)

    const createdPluginKey = pluginPropsRef.current.pluginKey

    lastDispatchedPropsRef.current = pluginPropsRef.current
    setPluginInitialized(true)

    return () => {
      setPluginInitialized(false)
      lastDispatchedPropsRef.current = null
      pluginEditor.unregisterPlugin(createdPluginKey)
      removalFrameRef.current = window.requestAnimationFrame(() => {
        removalFrameRef.current = null
        if (element.parentNode) {
          element.parentNode.removeChild(element)
        }
      })
    }
  }, [componentName, menuEl, pluginEditor])

  useEffect(() => {
    if (!pluginInitialized || !pluginEditor || pluginEditor.isDestroyed) {
      return
    }

    const previous = lastDispatchedPropsRef.current
    if (previous && areShallowEqual(previous, pluginPropsRef.current)) {
      return
    }

    lastDispatchedPropsRef.current = pluginPropsRef.current
    pluginEditor.view.dispatch(
      pluginEditor.state.tr.setMeta('async', true).setMeta(resolvedPluginKey, {
        type: 'updateOptions',
        options: pluginPropsRef.current,
      }),
    )
  })

  return menuEl
}
