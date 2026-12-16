import { reactKeys, reorderSiblings } from '@handlewithcare/react-prosemirror'
import { Extension } from '@tiptap/core'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    reactProseMirror: {
      /**
       * Reorder adjacent sibling nodes starting at the given parent start position
       * while preserving React component state and keys.
       * @param pos Document position at the start of the parent node's content.
       * @param order New child index order (for example, `[1, 0]` swaps the first two children).
       * @returns Whether the reorder transaction was applied.
       * @example
       * ```ts
       * editor.commands.reorderSiblings(0, [1, 0])
       * ```
       */
      reorderSiblings: (pos: number, order: number[]) => ReturnType
    }
  }
}

/**
 * Tiptap extension that integrates `@handlewithcare/react-prosemirror` key tracking
 * and exposes the `reorderSiblings` command. Automatically registered by `useEditor`.
 * @example
 * ```ts
 * const editor = new Editor({
 *   extensions: [StarterKit, ReactProseMirror],
 * })
 * ```
 */
export const ReactProseMirror = Extension.create({
  name: 'reactProseMirror',

  addProseMirrorPlugins() {
    return [reactKeys()]
  },

  addCommands() {
    return {
      reorderSiblings:
        (pos, order) =>
        ({ state, dispatch }) =>
          reorderSiblings(pos, order)(state, dispatch),
    }
  },
})
