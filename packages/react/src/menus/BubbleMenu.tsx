import { type BubbleMenuPluginProps, BubbleMenuPlugin } from '@tiptap/extension-bubble-menu'
import React from 'react'
import { createPortal } from 'react-dom'

import { useMenuPlugin } from './useMenuPlugin.js'

type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>

export type BubbleMenuProps = Optional<
  Omit<Optional<BubbleMenuPluginProps, 'pluginKey'>, 'element'>,
  'editor'
> &
  React.HTMLAttributes<HTMLDivElement>

export const BubbleMenu = React.forwardRef<HTMLDivElement, BubbleMenuProps>(
  (
    {
      pluginKey,
      editor,
      updateDelay,
      resizeDelay,
      appendTo,
      shouldShow = null,
      getReferencedVirtualElement,
      options,
      children,
      ...restProps
    },
    ref,
  ) => {
    const element = useMenuPlugin<Omit<BubbleMenuPluginProps, 'editor' | 'element'>>({
      componentName: 'BubbleMenu',
      defaultKeyPrefix: 'bubbleMenu',
      pluginKey,
      editor,
      pluginProps: {
        updateDelay,
        resizeDelay,
        appendTo,
        shouldShow,
        getReferencedVirtualElement,
        options,
      },
      restProps,
      forwardedRef: ref,
      createPlugin: BubbleMenuPlugin,
    })

    if (!element) {
      return null
    }

    return createPortal(children, element)
  },
)
