import { defineComponent, h, inject, onBeforeUnmount, onMounted, shallowRef } from 'vue'

export const NodeViewContent = defineComponent({
  name: 'NodeViewContent',

  props: {
    as: {
      type: String,
      default: 'div',
    },
  },

  setup(props) {
    const nodeViewContentRef = inject<((el: HTMLElement | null) => void) | undefined>(
      'nodeViewContentRef',
      undefined,
    )
    const element = shallowRef<HTMLElement | null>(null)

    onMounted(() => {
      if (nodeViewContentRef && element.value) {
        nodeViewContentRef(element.value)
      }
    })

    onBeforeUnmount(() => {
      nodeViewContentRef?.(null)
    })

    return () =>
      h(props.as, {
        ref: element,
        style: {
          whiteSpace: 'pre-wrap',
        },
        'data-node-view-content': '',
      })
  },
})
