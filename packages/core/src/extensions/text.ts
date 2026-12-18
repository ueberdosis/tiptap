import { Node } from '../Node.js'

/**
 * This extension allows you to create text nodes.
 * @see https://www.tiptap.dev/api/nodes/text
 * @example
 * const CustomText = TextExtension.extend({ renderMarkdown: node => node.text || '' })
 */
export const TextExtension = Node.create({
  name: 'text',
  group: 'inline',

  parseMarkdown: token => {
    return {
      type: 'text',
      text: token.text || '',
    }
  },

  renderMarkdown: node => node.text || '',
})
