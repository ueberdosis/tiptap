import Document from '@tiptap/extension-document'
import Paragraph, { type ParagraphOptions } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { default as DefaultText } from '@tiptap/extension-text'
import TextExtension from '@tiptap/extension-text'
import { Paragraph as BaseParagraph } from '@tiptap/extension-paragraph'
import type { ParagraphOptions as CoreParagraphOptions } from '@tiptap/extension-paragraph'

export const extensions = [Document, Paragraph, Text, DefaultText, TextExtension, BaseParagraph]
export type Options = ParagraphOptions | CoreParagraphOptions
