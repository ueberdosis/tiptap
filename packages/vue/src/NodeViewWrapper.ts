import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  DefineComponent,
  HTMLAttributes,
  ImgHTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  SelectHTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  TextareaHTMLAttributes,
  ThHTMLAttributes,
} from 'vue'
import { defineComponent, h } from 'vue'

/**
 * Tag-specific native attributes, for the tags whose attributes differ from the
 * common HTML ones. Vue exports `NativeElements` from `vue` only since 3.3.4,
 * while this package accepts `vue: ^3.0.0`, so the map is kept here.
 */
type NativeElementsMap = {
  a: AnchorHTMLAttributes
  button: ButtonHTMLAttributes
  img: ImgHTMLAttributes
  input: InputHTMLAttributes
  label: LabelHTMLAttributes
  select: SelectHTMLAttributes
  table: TableHTMLAttributes
  td: TdHTMLAttributes
  textarea: TextareaHTMLAttributes
  th: ThHTMLAttributes
  [tag: string]: HTMLAttributes
}

type NativeTag = keyof NativeElementsMap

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

// Native attributes fall through to the root element at runtime. Infer them
// from `as` so vue-tsc strictTemplates accepts tag-specific attrs
// (href, disabled, colspan, …) (#8658).
export const NodeViewWrapper = NodeViewWrapperComponent as unknown as {
  new <T extends NativeTag = 'div'>(
    props: NodeViewWrapperProps<T>,
  ): {
    $props: NodeViewWrapperProps<T>
  }
} & DefineComponent<NodeViewWrapperProps>
