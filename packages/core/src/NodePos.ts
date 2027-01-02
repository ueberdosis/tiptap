import type { Fragment, Node as PMNode, ResolvedPos } from '@tiptap/pm/model'

import type { Editor } from './Editor.js'
import type { Content, Range } from './types.js'

export class NodePos {
  private resolvedPos: ResolvedPos

  private isBlock: boolean

  private editor: Editor

  private get name(): string {
    return this.node.type.name
  }

  constructor(pos: ResolvedPos, editor: Editor, isBlock = false, node: PMNode | null = null) {
    this.isBlock = isBlock
    this.resolvedPos = pos
    this.editor = editor
    this.currentNode = node
  }

  private currentNode: PMNode | null = null

  get node(): PMNode {
    return this.currentNode || this.resolvedPos.node()
  }

  get element(): HTMLElement {
    return this.editor.view.domAtPos(this.pos).node as HTMLElement
  }

  public actualDepth: number | null = null

  get depth(): number {
    return this.actualDepth ?? this.resolvedPos.depth
  }

  get pos(): number {
    return this.resolvedPos.pos
  }

  get content(): Fragment {
    return this.node.content
  }

  set content(content: Content) {
    let from = this.from
    let to = this.to

    if (this.isBlock) {
      if (this.content.size === 0) {
        console.error(
          `You can’t set content on a block node. Tried to set content on ${this.name} at ${this.pos}`,
        )
        return
      }

      from = this.from + 1
      to = this.to - 1
    }

    this.editor.commands.insertContentAt({ from, to }, content)
  }

  get attributes(): { [key: string]: any } {
    return this.node.attrs
  }

  get textContent(): string {
    return this.node.textContent
  }

  get size(): number {
    return this.node.nodeSize
  }

  get from(): number {
    if (this.isBlock) {
      return this.resolvedPos.node() === this.node ? this.resolvedPos.before() : this.pos
    }

    return this.resolvedPos.start(this.resolvedPos.depth)
  }

  get range(): Range {
    return {
      from: this.from,
      to: this.to,
    }
  }

  get to(): number {
    if (this.isBlock) {
      return this.from + this.size
    }

    return this.resolvedPos.end(this.resolvedPos.depth) + (this.node.isText ? 0 : 1)
  }

  get parent(): NodePos | null {
    if (this.depth === 0) {
      return null
    }

    const parentPos = this.resolvedPos.start(this.depth - 1)
    const $pos = this.resolvedPos.doc.resolve(parentPos)

    const isBlock = $pos.depth > 0 && $pos.node().isBlock && !$pos.node().isTextblock

    return new NodePos($pos, this.editor, isBlock)
  }

  private blockSibling(node: PMNode, start: number): NodePos {
    const $pos = this.resolvedPos.doc.resolve(start + (node.isAtom ? 0 : 1))
    const sibling = new NodePos($pos, this.editor, !node.isTextblock, node)

    sibling.actualDepth = this.depth

    return sibling
  }

  get before(): NodePos | null {
    if (this.isBlock) {
      const previous = this.resolvedPos.doc.resolve(this.from).nodeBefore

      return previous ? this.blockSibling(previous, this.from - previous.nodeSize) : null
    }

    let $pos = this.resolvedPos.doc.resolve(this.from - 2)

    if ($pos.depth !== this.depth) {
      $pos = this.resolvedPos.doc.resolve(this.from - 3)
    }

    return new NodePos($pos, this.editor)
  }

  get after(): NodePos | null {
    if (this.isBlock) {
      const next = this.resolvedPos.doc.resolve(this.to).nodeAfter

      return next ? this.blockSibling(next, this.to) : null
    }

    let $pos = this.resolvedPos.doc.resolve(this.to + 1)

    if ($pos.depth !== this.depth) {
      $pos = this.resolvedPos.doc.resolve(this.to + 3)
    }

    return new NodePos($pos, this.editor)
  }

  get children(): NodePos[] {
    const children: NodePos[] = []

    this.node.content.forEach((node, offset) => {
      const isBlock = node.isBlock && !node.isTextblock
      const isNonTextAtom = node.isAtom && !node.isText
      const isInline = node.isInline

      const targetPos = this.pos + offset + (isNonTextAtom ? 0 : 1)

      // Check if targetPos is within valid document range
      if (targetPos < 0 || targetPos > this.resolvedPos.doc.nodeSize - 2) {
        return
      }

      const $pos = this.resolvedPos.doc.resolve(targetPos)

      // Only apply depth check for non-block, non-inline nodes (i.e., textblocks)
      // Inline nodes should always be included as children since we're iterating
      // over direct children via this.node.content
      if (!isBlock && !isInline && $pos.depth <= this.depth) {
        return
      }

      // Pass the node for both block and inline nodes to ensure correct node reference
      const childNodePos = new NodePos(
        $pos,
        this.editor,
        isBlock,
        isBlock || isInline ? node : null,
      )

      if (isBlock) {
        childNodePos.actualDepth = this.depth + 1
      }

      children.push(childNodePos)
    })

    return children
  }

  get firstChild(): NodePos | null {
    return this.children[0] || null
  }

  get lastChild(): NodePos | null {
    const children = this.children

    return children.at(-1) || null
  }

  closest(selector: string, attributes: { [key: string]: any } = {}): NodePos | null {
    const keys = Object.keys(attributes)
    let ancestor = this.parent

    while (ancestor) {
      const { type, attrs } = ancestor.node

      if (type.name === selector && keys.every(key => attrs[key] === attributes[key])) {
        return ancestor
      }

      ancestor = ancestor.parent
    }

    return null
  }

  querySelector(selector: string, attributes: { [key: string]: any } = {}): NodePos | null {
    return this.querySelectorAll(selector, attributes, true)[0] || null
  }

  querySelectorAll(
    selector: string,
    attributes: { [key: string]: any } = {},
    firstItemOnly = false,
  ): NodePos[] {
    let nodes: NodePos[] = []

    if (!this.children || this.children.length === 0) {
      return nodes
    }
    const attrKeys = Object.keys(attributes)

    /**
     * Finds all children recursively that match the selector and attributes
     * If firstItemOnly is true, it will return the first item found
     */
    this.children.forEach(childPos => {
      // If we already found a node and we only want the first item, we dont need to keep going
      if (firstItemOnly && nodes.length > 0) {
        return
      }

      if (childPos.node.type.name === selector) {
        const doesAllAttributesMatch = attrKeys.every(
          key => attributes[key] === childPos.node.attrs[key],
        )

        if (doesAllAttributesMatch) {
          nodes.push(childPos)
        }
      }

      // If we already found a node and we only want the first item, we can stop here and skip the recursion
      if (firstItemOnly && nodes.length > 0) {
        return
      }

      nodes = [...nodes, ...childPos.querySelectorAll(selector, attributes, firstItemOnly)]
    })

    return nodes
  }

  setAttribute(attributes: { [key: string]: any }) {
    const { tr } = this.editor.state

    tr.setNodeMarkup(this.from, undefined, {
      ...this.node.attrs,
      ...attributes,
    })

    this.editor.view.dispatch(tr)
  }
}
