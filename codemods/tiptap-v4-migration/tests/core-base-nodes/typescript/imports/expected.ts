import { DocumentExtension as Document } from '@tiptap/core'
import { ParagraphExtension as Paragraph, type ParagraphOptions } from '@tiptap/core'
import { TextExtension as Text } from '@tiptap/core'
import { TextExtension as DefaultText } from '@tiptap/core'
import { TextExtension } from '@tiptap/core'
import { ParagraphExtension as BaseParagraph } from '@tiptap/core'
import type { ParagraphOptions as CoreParagraphOptions } from '@tiptap/core'

export const extensions = [Document, Paragraph, Text, DefaultText, TextExtension, BaseParagraph]
export type Options = ParagraphOptions | CoreParagraphOptions
