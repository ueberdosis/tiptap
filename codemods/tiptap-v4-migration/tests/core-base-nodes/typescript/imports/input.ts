import Document from '@tiptap/extension-document'
import Paragraph, { type ParagraphOptions } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { default as DefaultText } from '@tiptap/extension-text'
import TextExtension from '@tiptap/extension-text'
import { Paragraph as BaseParagraph } from '@tiptap/extension-paragraph'
import type { ParagraphOptions as CoreParagraphOptions } from '@tiptap/extension-paragraph'
import /* base node */ CommentedText from '@tiptap/extension-text'
import { Paragraph /* inline comment */ as CommentedParagraph } from '@tiptap/extension-paragraph'
export { Document as ReexportedDocument } from '@tiptap/extension-document'

export const extensions = [
  Document,
  Paragraph,
  Text,
  DefaultText,
  TextExtension,
  BaseParagraph,
  CommentedText,
  CommentedParagraph,
]
export type Options = ParagraphOptions | CoreParagraphOptions
