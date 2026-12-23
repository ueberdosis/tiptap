import { AttrStep } from '@tiptap/pm/transform'
import type { ViewMutationRecord } from '@tiptap/pm/view'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { createViewMutationTestContext } from '../tests/utils/createViewMutationTestContext.js'
import { Editor } from './Editor.js'
import { Node } from './Node.js'
import { NodeView } from './NodeView.js'
import type { NodeViewRendererProps } from './types.js'

const createProps = (getPos: () => number | undefined) => {
  return {
    editor: {},
    extension: {},
    node: {},
    decorations: [],
    innerDecorations: {},
    view: {},
    HTMLAttributes: {},
    getPos,
  } as unknown as NodeViewRendererProps
}

describe('NodeView getPos', () => {
  it('returns the position from prosemirror', () => {
    const nodeView = new NodeView(
      null,
      createProps(() => 7),
    )

    expect(nodeView.getPos()).toBe(7)
  })

  it('returns undefined instead of throwing while the view tree is mid-update', () => {
    // prosemirror-view's posBeforeChild throws a TypeError when the node
    // view desc is not attached to its parent yet.
    const nodeView = new NodeView(
      null,
      createProps(() => {
        throw new TypeError("Cannot read properties of undefined (reading 'size')")
      }),
    )

    expect(nodeView.getPos()).toBeUndefined()
  })
})

function createNodeView() {
  const context = createViewMutationTestContext()
  const { wrapper, contentDOM } = context

  class TestNodeView extends NodeView<null> {
    get dom() {
      return wrapper
    }

    get contentDOM() {
      return contentDOM
    }
  }

  const nodeView = new TestNodeView(null, {
    editor: { isFocused: true },
    extension: {},
    node: { isLeaf: false, isAtom: false },
    decorations: [],
    innerDecorations: {},
    view: {},
    HTMLAttributes: {},
    getPos: () => 0,
  } as unknown as NodeViewRendererProps)

  return { nodeView, ...context }
}

describe('NodeView ignoreMutation on iOS', () => {
  afterEach(() => {
    document.body.replaceChildren()
    vi.unstubAllGlobals()
  })

  it('ignores framework chrome mounted inside dom outside contentDOM', () => {
    const { nodeView, chrome, createEditableChild, childListMutation } = createNodeView()
    const mounted = createEditableChild()

    chrome.append(mounted)

    expect(nodeView.ignoreMutation(childListMutation(chrome, [mounted]))).toBe(true)
  })

  it('ignores a childList mutation whose target is dom itself', () => {
    const { nodeView, wrapper, createEditableChild, childListMutation } = createNodeView()
    const mounted = createEditableChild()

    wrapper.append(mounted)

    expect(nodeView.ignoreMutation(childListMutation(wrapper, [mounted]))).toBe(true)
  })

  it('lets ProseMirror handle childList mutations inside contentDOM', () => {
    const { nodeView, contentDOM, createEditableChild, childListMutation } = createNodeView()
    const edited = createEditableChild()

    contentDOM.append(edited)

    expect(nodeView.ignoreMutation(childListMutation(contentDOM, [edited]))).toBe(false)
  })
})

function createLeafNodeView() {
  const wrapper = document.createElement('span')

  wrapper.contentEditable = 'false'
  wrapper.append(document.createTextNode('@mention'))
  document.body.append(wrapper)

  class LeafNodeView extends NodeView<null> {
    get dom() {
      return wrapper
    }
  }

  const nodeView = new LeafNodeView(null, {
    editor: {},
    extension: {},
    node: { isLeaf: true, isAtom: true },
    decorations: [],
    innerDecorations: {},
    view: {},
    HTMLAttributes: {},
    getPos: () => 0,
  } as unknown as NodeViewRendererProps)

  return { nodeView, wrapper }
}

describe('NodeView ignoreMutation without contentDOM', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  it('lets ProseMirror handle selection changes inside the node view', () => {
    const { nodeView, wrapper } = createLeafNodeView()
    const mutation = { type: 'selection', target: wrapper } as unknown as ViewMutationRecord

    expect(nodeView.ignoreMutation(mutation)).toBe(false)
  })

  it('still ignores DOM mutations inside the node view', () => {
    const { nodeView, wrapper } = createLeafNodeView()
    const mutation = {
      type: 'childList',
      target: wrapper,
      addedNodes: [],
      removedNodes: [],
    } as unknown as ViewMutationRecord

    expect(nodeView.ignoreMutation(mutation)).toBe(true)
  })
})

describe('NodeView updateAttributes and deleteNode', () => {
  it('updates attributes via AttrStep and deletes the node', () => {
    const Doc = Node.create({ name: 'doc', topNode: true, content: 'block+' })
    const Paragraph = Node.create({
      name: 'paragraph',
      group: 'block',
      content: 'text*',
      parseHTML: () => [{ tag: 'p' }],
      renderHTML: () => ['p', 0],
    })
    const Text = Node.create({ name: 'text' })

    class AtomNodeView extends NodeView<null> {
      private readonly element = document.createElement('div')

      override get dom(): HTMLElement {
        return this.element
      }
    }

    const steps: unknown[] = []
    let capturedView: NodeView<null> | null = null

    const Counter = Node.create({
      name: 'counter',
      group: 'block',
      atom: true,
      addAttributes: () => ({ count: { default: 0 } }),
      parseHTML: () => [{ tag: 'counter-node' }],
      renderHTML: () => ['counter-node'],
      addNodeView() {
        return props => {
          const view = new AtomNodeView(null, props)
          capturedView = view
          return view
        }
      },
    })

    const editor = new Editor({
      extensions: [Doc, Paragraph, Text, Counter],
      content: '<counter-node></counter-node><p>after</p>',
      onTransaction: ({ transaction }) => {
        steps.push(...transaction.steps)
      },
    })

    expect(capturedView).not.toBeNull()

    capturedView!.updateAttributes({ count: 3 })
    expect(editor.state.doc.firstChild?.attrs.count).toBe(3)
    expect(steps.some(step => step instanceof AttrStep)).toBe(true)

    capturedView!.deleteNode()
    expect(editor.state.doc.firstChild?.type.name).toBe('paragraph')

    editor.destroy()
  })
})
