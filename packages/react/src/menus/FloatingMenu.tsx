import type { FloatingMenuPluginProps } from '@tiptap/extension-floating-menu'
import { FloatingMenuPlugin } from '@tiptap/extension-floating-menu'
import React from 'react'
import { createPortal } from 'react-dom'

import { useMenuPlugin } from './useMenuPlugin.js'

type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>

export type FloatingMenuProps = Omit<
  Optional<FloatingMenuPluginProps, 'pluginKey'>,
  'element' | 'editor'
> & {
  editor?: FloatingMenuPluginProps['editor'] | null
  options?: FloatingMenuPluginProps['options']
} & React.HTMLAttributes<HTMLDivElement>

export const FloatingMenu = React.forwardRef<HTMLDivElement, FloatingMenuProps>(
  (
    {
      pluginKey,
      editor,
      updateDelay,
      resizeDelay,
      appendTo,
      shouldShow = null,
      options,
      children,
      ...restProps
    },
    ref,
  ) => {
    const element = useMenuPlugin<Omit<FloatingMenuPluginProps, 'editor' | 'element'>>({
      componentName: 'FloatingMenu',
      defaultKeyPrefix: 'floatingMenu',
      pluginKey,
      editor,
      pluginProps: {
        updateDelay,
        resizeDelay,
        appendTo,
        shouldShow,
        options,
      },
      restProps,
      forwardedRef: ref,
      createPlugin: FloatingMenuPlugin,
    })

    if (!element) {
      return null
    }

    return createPortal(children, element)
  },
)
