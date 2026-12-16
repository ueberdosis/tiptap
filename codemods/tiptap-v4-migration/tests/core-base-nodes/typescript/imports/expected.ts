import { DocumentExtension as Document } from '@tiptap/core'
import { ParagraphExtension as Paragraph, type ParagraphOptions } from '@tiptap/core'
import { TextExtension as Text } from '@tiptap/core'
import { TextExtension } from '@tiptap/core'
import { ParagraphExtension as BaseParagraph } from '@tiptap/core'
import type { ParagraphOptions as CoreParagraphOptions } from '@tiptap/core'

export const extensions = [Document, Paragraph, Text, TextExtension, BaseParagraph]
export type Options = ParagraphOptions | CoreParagraphOptions
