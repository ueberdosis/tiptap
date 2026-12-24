import {
  type Editor,
  type InsertContentAtOptions as MarkdownInsertContentAtOptions,
  type InsertContentOptions as MarkdownInsertContentOptions,
  type SetContentOptions as MarkdownSetContentOptions,
  commands,
  Extension,
} from '@tiptap/core'
import type { marked, Token } from 'marked'

import MarkdownManager, { type MarkdownMarkedInstance } from './MarkdownManager.js'
import type { ContentType } from './types.js'
import { MarkdownClipboard } from './MarkdownClipboard.js'
import { assumeContentType } from './utils.js'

declare module '@tiptap/core' {
  interface Editor {
    /**
     * Get the content of the editor as markdown.
     */
    getMarkdown: () => string

    /**
     * The markdown manager instance.
     */
    markdown?: MarkdownManager
  }

  interface EditorOptions {
    /**
     * The content type the content is provided as.
     *
     * @default 'json'
     */
    contentType?: ContentType
  }

  interface Storage {
    markdown: MarkdownExtensionStorage
  }

  interface InsertContentOptions {
    /**
     * The content type the content is provided as.
     *
     * @default 'json'
     */
    contentType?: ContentType
  }

  interface InsertContentAtOptions {
    /**
     * The content type the content is provided as.
     *
     * @default 'json'
     */
    contentType?: ContentType
  }

  interface SetContentOptions {
    /**
     * The content type the content is provided as.
     *
     * @default 'json'
     */
    contentType?: ContentType
  }
}

export type MarkdownExtensionOptions = {
  /**
   * Configure the indentation style and size for lists and code blocks.
   * - `style`: Choose between spaces or tabs. Default is 'space'.
   * - `size`: Number of spaces or tabs for indentation. Default is 2.
   */
  indentation?: { style?: 'space' | 'tab'; size?: number }

  /**
   * Use a custom version of `marked` for markdown parsing and serialization.
   * By default, each editor gets a callable parser initialized with the current
   * global `marked` settings. A supplied parser is used directly.
   */
  marked?: MarkdownMarkedInstance

  /**
   * Options to pass to `marked.setOptions()`.
   * See the [marked documentation](https://marked.js.org/using_advanced#options) for available options.
   */
  markedOptions?: Parameters<typeof marked.setOptions>[0]

  /**
   * Parse pasted plain text as markdown. Pastes with HTML use the normal HTML paste,
   * Shift+paste stays raw, and text without markdown syntax is pasted as usual.
   * Paste rules of other extensions don't run on text pasted as markdown, and Link doesn't
   * relink the selection for it either.
   * @default false
   * @example
   * Markdown.configure({ transformPastedText: true })
   */
  transformPastedText?: boolean

  /**
   * Decides whether pasted text is parsed as markdown.
   * Only runs when `transformPastedText` is enabled, and not for HTML pastes or Shift+paste.
   * @param text - The pasted plain text.
   * @param context - Extra information about the paste.
   * @param context.tokens - The markdown tokens of the text.
   * @param context.editor - The editor instance.
   * @param context.defaultShouldTransform - The built-in decision, `true` when the text has markdown syntax.
   * @returns `true` to parse the text as markdown.
   * @example
   * Markdown.configure({
   *   transformPastedText: true,
   *   shouldTransformPastedText: (text, { defaultShouldTransform }) =>
   *     !text.includes('@') && defaultShouldTransform,
   * })
   */
  shouldTransformPastedText?: (
    text: string,
    context: { tokens: Token[]; editor: Editor; defaultShouldTransform: boolean },
  ) => boolean
}

export type MarkdownExtensionStorage = {
  manager: MarkdownManager
}

export const Markdown = Extension.create<MarkdownExtensionOptions, MarkdownExtensionStorage>({
  name: 'markdown',

  addOptions() {
    return {
      indentation: { style: 'space', size: 2 },
      marked: undefined,
      markedOptions: {},
      // TODO: consider enabling this by default in the next major version
      transformPastedText: false,
      shouldTransformPastedText: undefined,
    }
  },

  addExtensions() {
    return [MarkdownClipboard.configure({ getOptions: () => this.options })]
  },

  addCommands() {
    return {
      setContent: (content, options?: MarkdownSetContentOptions) => {
        // if no contentType is specified, we assume the content is in JSON format OR HTML format
        if (!options?.contentType) {
          return commands.setContent(content, options)
        }

        const actualContentType = assumeContentType(content, options?.contentType)

        if (actualContentType !== 'markdown' || !this.editor.markdown) {
          return commands.setContent(content, options)
        }

        const mdContent = this.editor.markdown.parse(content as string)
        return commands.setContent(mdContent, options)
      },

      insertContent: (value, options?: MarkdownInsertContentOptions) => {
        // if no contentType is specified, we assume the content is in JSON format OR HTML format
        if (!options?.contentType) {
          return commands.insertContent(value, options)
        }

        const actualContentType = assumeContentType(value, options?.contentType)

        if (actualContentType !== 'markdown' || !this.editor.markdown) {
          return commands.insertContent(value, options)
        }

        const mdContent = this.editor.markdown.parse(value as string)
        return commands.insertContent(mdContent, options)
      },

      insertContentAt: (position, value, options?: MarkdownInsertContentAtOptions) => {
        // if no contentType is specified, we assume the content is in JSON format OR HTML format
        if (!options?.contentType) {
          return commands.insertContentAt(position, value, options)
        }

        const actualContentType = assumeContentType(value, options?.contentType)

        if (actualContentType !== 'markdown' || !this.editor.markdown) {
          return commands.insertContentAt(position, value, options)
        }

        const mdContent = this.editor.markdown.parse(value as string)
        return commands.insertContentAt(position, mdContent, options)
      },
    }
  },

  addStorage() {
    return {
      manager: new MarkdownManager({
        indentation: this.options.indentation,
        marked: this.options.marked,
        markedOptions: this.options.markedOptions,
        extensions: [],
      }),
    }
  },

  onBeforeCreate() {
    if (this.editor.markdown) {
      console.error(
        '[tiptap][markdown]: There is already a `markdown` property on the editor instance. This might lead to unexpected behavior.',
      )
      return
    }

    this.storage.manager = new MarkdownManager({
      indentation: this.options.indentation,
      marked: this.options.marked,
      markedOptions: this.options.markedOptions,
      extensions: this.editor.extensionManager.baseExtensions,
    })

    this.editor.markdown = this.storage.manager

    // add a `getMarkdown()` method to the editor
    this.editor.getMarkdown = () => {
      return this.storage.manager.serialize(this.editor.getJSON())
    }

    if (!this.editor.options.contentType) {
      return
    }

    const assumedType = assumeContentType(
      this.editor.options.content,
      this.editor.options.contentType,
    )
    if (assumedType !== 'markdown') {
      return
    }

    if (!this.editor.markdown) {
      throw new Error(
        '[tiptap][markdown]: The `contentType` option is set to "markdown", but the Markdown extension is not added to the editor. Please add the Markdown extension to use this feature.',
      )
    }

    if (
      this.editor.options.content === undefined ||
      typeof this.editor.options.content !== 'string'
    ) {
      throw new Error(
        '[tiptap][markdown]: The `contentType` option is set to "markdown", but the initial content is not a string. Please provide the initial content as a markdown string.',
      )
    }

    const json = this.editor.markdown.parse(this.editor.options.content as string)

    // If the parsed markdown produced no content, leave options.content
    // as-is (empty string) so that createDoc / DOMParser.parse can fill in
    // the required block node via ProseMirror's ContentMatch.fillBefore.
    if (json.content?.length) {
      this.editor.options.content = json
    }
  },
})
