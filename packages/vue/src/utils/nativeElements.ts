import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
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

/**
 * Tag-specific native attributes, for the tags whose attributes differ from the
 * common HTML ones. Vue exports `NativeElements` from `vue` only since 3.3.4,
 * while this package accepts `vue: ^3.0.0`, so the map is kept here.
 */
export type NativeElementsMap = {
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

export type NativeTag = keyof NativeElementsMap
