import type { KeyboardShortcutCommand } from '@tiptap/core'
import { Extension } from '@tiptap/core'

import { handleListGap } from './listHelpers/handleListGap.js'
import { handleBackspace, handleDelete, handleTab } from './listHelpers/index.js'

export type ListKeymapOptions = {
  /**
   * An array of list types. This is used for item and wrapper list matching.
   * @default []
   * @example [{ itemName: 'listItem', wrapperNames: ['bulletList', 'orderedList'] }]
   */
  listTypes: Array<{
    itemName: string
    wrapperNames: string[]
  }>
}

/**
 * Adjusts how Backspace and Delete work around list items.
 * Backspace or Delete in an empty paragraph between compatible lists removes it and joins the lists.
 * Delete at the end of the last list item before the paragraph also joins the lists.
 * @see https://www.tiptap.dev/api/extensions/list-keymap
 */
export const ListKeymap = Extension.create<ListKeymapOptions>({
  name: 'listKeymap',

  addOptions() {
    return {
      listTypes: [
        {
          itemName: 'listItem',
          wrapperNames: ['bulletList', 'orderedList'],
        },
        {
          itemName: 'taskItem',
          wrapperNames: ['taskList'],
        },
      ],
    }
  },

  addKeyboardShortcuts() {
    const deleteForward: KeyboardShortcutCommand = ({ editor }) => {
      if (handleListGap(editor, this.options.listTypes, 1)) {
        return true
      }

      let handled = false

      this.options.listTypes.forEach(({ itemName }) => {
        if (editor.state.schema.nodes[itemName] === undefined) {
          return
        }

        if (handleDelete(editor, itemName)) {
          handled = true
        }
      })

      return handled
    }

    const deleteBackward: KeyboardShortcutCommand = ({ editor }) => {
      if (handleListGap(editor, this.options.listTypes, -1)) {
        return true
      }

      let handled = false

      this.options.listTypes.forEach(({ itemName, wrapperNames }) => {
        if (editor.state.schema.nodes[itemName] === undefined) {
          return
        }

        if (handleBackspace(editor, itemName, wrapperNames)) {
          handled = true
        }
      })

      return handled
    }

    return {
      Delete: deleteForward,
      'Mod-Delete': deleteForward,
      Backspace: deleteBackward,
      'Mod-Backspace': deleteBackward,
      Tab: ({ editor }) => {
        // stop at the first handled list type so a single Tab cannot sink the block twice
        for (const { itemName, wrapperNames } of this.options.listTypes) {
          if (editor.state.schema.nodes[itemName] === undefined) {
            continue
          }

          if (handleTab(editor, itemName, wrapperNames)) {
            return true
          }
        }

        return false
      },
    }
  },
})
