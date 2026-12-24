import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import type { NativeElementsMap, NativeTag } from './utils/nativeElements.js'

export type NodeViewWrapperProps<T extends NativeTag = 'div'> = {
  /**
   * The element (or component) tag to render as the wrapper root.
   */
  as?: T
} & NativeElementsMap[T]

const NodeViewWrapperComponent = defineComponent({
  name: 'NodeViewWrapper',

  props: {
    as: {
      type: String,
      default: 'div',
    },
  },

  inject: ['onDragStart', 'decorationClasses'],

  render() {
    return h(
      this.as,
      {
        // @ts-ignore
        class: this.decorationClasses,
        style: {
          whiteSpace: 'normal',
        },
        'data-node-view-wrapper': '',
        // @ts-ignore (https://github.com/vuejs/vue-next/issues/3031)
        onDragstart: this.onDragStart,
      },
      this.$slots.default?.(),
    )
  },
})

// Native attributes fall through to the root element at runtime. A generic
// function signature keeps the tag-dependent inference in Vue's template type
// check: `as="button"` accepts `disabled`, `as="a"` accepts `href` (#8658).
export const NodeViewWrapper = NodeViewWrapperComponent as unknown as <T extends NativeTag = 'div'>(
  props: NodeViewWrapperProps<T>,
) => VNode
