import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import type { NativeElementsMap, NativeTag } from './utils/nativeElements.js'

export type NodeViewContentProps<T extends NativeTag = 'div'> = {
  /**
   * The element (or component) tag to render as the content root.
   */
  as?: T
} & NativeElementsMap[T]

const NodeViewContentComponent = defineComponent({
  name: 'NodeViewContent',

  props: {
    as: {
      type: String,
      default: 'div',
    },
  },

  inject: {
    nodeViewContentRef: { default: undefined },
  },

  mounted() {
    const ref = (this as any).nodeViewContentRef as ((el: HTMLElement | null) => void) | undefined
    if (ref && this.$el) {
      ref(this.$el)
    }
  },

  beforeUnmount() {
    const ref = (this as any).nodeViewContentRef as ((el: HTMLElement | null) => void) | undefined
    if (ref) {
      ref(null)
    }
  },

  render() {
    return h(this.as, {
      style: {
        whiteSpace: 'pre-wrap',
      },
      'data-node-view-content': '',
    })
  },
})

// Native attributes fall through to the root element at runtime. A generic
// function signature keeps the tag-dependent inference in Vue's template type
// check: `as="pre"` accepts `contenteditable`, `as="a"` accepts `href` (#8658).
export const NodeViewContent = NodeViewContentComponent as unknown as <T extends NativeTag = 'div'>(
  props: NodeViewContentProps<T>,
) => VNode
