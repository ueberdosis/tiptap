import type { Ref } from 'vue'
import { defineComponent, h, inject, unref } from 'vue'

export const NodeViewWrapper = defineComponent({
  name: 'NodeViewWrapper',

  props: {
    as: {
      type: String,
      default: 'div',
    },
  },

  setup(props, { slots }) {
    const onDragStart = inject<((event: DragEvent) => void) | undefined>('onDragStart', undefined)
    const decorationClasses = inject<Ref<string> | undefined>('decorationClasses', undefined)

    return () =>
      h(
        props.as,
        {
          class: unref(decorationClasses),
          style: {
            whiteSpace: 'normal',
          },
          'data-node-view-wrapper': '',
          onDragstart: onDragStart,
        },
        slots.default?.(),
      )
  },
})
