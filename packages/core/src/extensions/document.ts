import { Node } from '../Node.js'

/**
 * The default document node which represents the top level node of the editor.
 * @see https://tiptap.dev/api/nodes/document
 * @example
 * const CustomDocument = DocumentExtension.extend({ content: 'heading block+' })
 */
export const DocumentExtension = Node.create({
  name: 'doc',
  topNode: true,
  content: 'block+',

  renderMarkdown: (node, h) => {
    if (!node.content) {
      return ''
    }

    return h.renderChildren(node.content, '\n\n')
  },
})
