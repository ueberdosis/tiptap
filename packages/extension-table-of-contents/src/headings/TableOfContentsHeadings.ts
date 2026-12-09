import { Extension } from '@tiptap/core'

import { LISTED_ATTRIBUTE, TABLE_OF_CONTENTS_NAME_ATTRIBUTE } from '../attributes.js'
import { findHeadingById } from './findHeadingById.js'
import { getHeadingTableOfContentsName } from './getHeadingTableOfContentsName.js'
import { isHeadingListed } from './isHeadingListed.js'

export type TableOfContentsHeadingsOptions = {
  /**
   * The node types that can be left out of the outline or renamed in it.
   * Use the same types as the `anchorTypes` of `TableOfContents`.
   * @default ['heading']
   */
  types: string[]
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    tableOfContentsHeadings: {
      /**
       * Leave the heading with this ID out of the outline, or put it back.
       * @param id The heading's `data-toc-id`.
       * @param listed `false` to leave it out, `true` to put it back.
       * @example editor.commands.setHeadingListed(id, false)
       */
      setHeadingListed: (id: string, listed: boolean) => ReturnType
      /**
       * Give the heading with this ID another name in the outline. Its text stays as it is.
       * @param id The heading's `data-toc-id`.
       * @param name The name, or `null` to use the heading's text again.
       * @example editor.commands.setHeadingTableOfContentsName(id, 'Sampling')
       */
      setHeadingTableOfContentsName: (id: string, name: string | null) => ReturnType
    }
  }
}

/**
 * Lets a heading say whether it belongs in the outline and what the outline calls it.
 * Both are stored on the heading, so every outline of the document agrees.
 */
export const TableOfContentsHeadings = Extension.create<TableOfContentsHeadingsOptions>({
  name: 'tableOfContentsHeadings',

  addOptions() {
    return {
      types: ['heading'],
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          // Only `false` is stored, so a listed heading looks like one from before this extension.
          [LISTED_ATTRIBUTE]: {
            default: null,
            renderHTML: attributes =>
              attributes[LISTED_ATTRIBUTE] === false ? { 'data-toc-listed': 'false' } : {},
            parseHTML: element =>
              element.getAttribute('data-toc-listed') === 'false' ? false : null,
          },
          [TABLE_OF_CONTENTS_NAME_ATTRIBUTE]: {
            default: null,
            renderHTML: attributes =>
              attributes[TABLE_OF_CONTENTS_NAME_ATTRIBUTE]
                ? { 'data-toc-name': attributes[TABLE_OF_CONTENTS_NAME_ATTRIBUTE] }
                : {},
            parseHTML: element => element.getAttribute('data-toc-name') || null,
          },
        },
      },
    ]
  },

  addCommands() {
    return {
      setHeadingListed:
        (id, listed) =>
        ({ tr, dispatch }) => {
          const heading = findHeadingById(tr.doc, id)

          if (!heading || isHeadingListed(heading.node) === listed) {
            return false
          }

          if (dispatch) {
            tr.setNodeAttribute(heading.pos, LISTED_ATTRIBUTE, listed ? null : false)
          }

          return true
        },

      setHeadingTableOfContentsName:
        (id, name) =>
        ({ tr, dispatch }) => {
          const heading = findHeadingById(tr.doc, id)

          if (!heading) {
            return false
          }

          // An empty name or the heading's own text means "use the text", so no name is stored.
          const trimmedName = name?.trim() ?? ''
          const nextName =
            trimmedName === '' || trimmedName === heading.node.textContent ? null : trimmedName

          if ((nextName ?? undefined) === getHeadingTableOfContentsName(heading.node)) {
            return false
          }

          if (dispatch) {
            tr.setNodeAttribute(heading.pos, TABLE_OF_CONTENTS_NAME_ATTRIBUTE, nextName)
          }

          return true
        },
    }
  },
})
