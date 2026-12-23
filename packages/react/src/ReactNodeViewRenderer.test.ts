import { act, render } from '@testing-library/react'
import { Editor, Node } from '@tiptap/core'
import type { NodeViewRendererProps } from '@tiptap/core'
import type { NodeView as ProseMirrorNodeView } from '@tiptap/pm/view'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import React, { useEffect, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { EditorContent } from './EditorContent.js'
import { EditorView } from './EditorView.js'
import { NodeViewContent } from './NodeViewContent.js'
import { NodeViewWrapper } from './NodeViewWrapper.js'
import { ReactNodeViewRenderer } from './ReactNodeViewRenderer.js'
import type { ReactNodeViewProps } from './types.js'

const renderedPositions: Array<number | undefined> = []
const renderErrors: unknown[] = []
const bumpHandles = new Map<string, () => void>()
const explodingIds = new Set<string>()
const selectionStateRenderCounts = new Map<string, number>()

// Optional hook run inside the click handler before the replace commands.
let beforeReplace: (() => void) | undefined

const ContainerComponent = (props: ReactNodeViewProps) => {
  const [, setTick] = useState(0)
  const id = props.node.attrs.id as string
  const renderKey = `${props.node.type.name}:${props.node.textContent}`

  selectionStateRenderCounts.set(renderKey, (selectionStateRenderCounts.get(renderKey) ?? 0) + 1)

  useEffect(() => {
    bumpHandles.set(id, () => setTick(tick => tick + 1))
    setTick(tick => tick + 1)

    return () => {
      bumpHandles.delete(id)
    }
  }, [id])

  if (explodingIds.has(id)) {
    throw new Error(`render bomb in container ${id}`)
  }

  // Calling getPos in the render path is what crashes with React 19.
  try {
    renderedPositions.push(props.getPos())
  } catch (error) {
    renderErrors.push(error)
    throw error
  }

  const replaceSelf = () => {
    beforeReplace?.()

    // setState first so React has pending sync work when the
    // transactions below run.
    setTick(tick => tick + 1)

    const pos = props.getPos()

    if (typeof pos !== 'number') {
      return
    }

    // Destroy this node view while mounted, then create a new one mid-update
    props.editor.commands.deleteRange({ from: pos, to: pos + props.node.nodeSize })
    props.editor.commands.insertContentAt(0, {
      type: 'container',
      attrs: { id: 'fresh' },
      content: [{ type: 'item', content: [{ type: 'paragraph' }] }],
    })
  }

  return React.createElement(
    NodeViewWrapper,
    {
      'data-node-view-selected': String(props.selected),
      'data-selection-inside': String(props.selectionInside),
    },
    React.createElement('button', {
      type: 'button',
      'data-testid': `replace-${id}`,
      onClick: replaceSelf,
    }),
    React.createElement(NodeViewContent),
  )
}

const ItemComponent = (props: ReactNodeViewProps) => {
  const renderKey = `${props.node.type.name}:${props.node.textContent}`

  selectionStateRenderCounts.set(renderKey, (selectionStateRenderCounts.get(renderKey) ?? 0) + 1)

  return React.createElement(
    NodeViewWrapper,
    {
      'data-node-view-selected': String(props.selected),
      'data-selection-inside': String(props.selectionInside),
    },
    React.createElement(NodeViewContent),
  )
}

const WidgetComponent = () => {
  return React.createElement(NodeViewWrapper, null)
}

const ReactParagraphComponent = () => {
  return React.createElement(NodeViewWrapper, null, React.createElement(NodeViewContent))
}

const ReactParagraph = Paragraph.extend({
  addNodeView() {
    return ReactNodeViewRenderer(ReactParagraphComponent)
  },
})

const Container = Node.create({
  name: 'container',
  group: 'block',
  content: 'item+',

  addAttributes() {
    return {
      id: { default: null },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="container"]' }]
  },

  renderHTML() {
    return ['div', { 'data-type': 'container' }, 0]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ContainerComponent)
  },
})

const Item = Node.create({
  name: 'item',
  group: 'block',
  content: 'paragraph+',

  parseHTML() {
    return [{ tag: 'div[data-type="item"]' }]
  },

  renderHTML() {
    return ['div', { 'data-type': 'item' }, 0]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ItemComponent)
  },
})

const ContainerWithTextSelection = Container.extend({
  addNodeView() {
    return ReactNodeViewRenderer(ContainerComponent, { selectedOnTextSelection: true })
  },
})

const ItemWithTextSelection = Item.extend({
  addNodeView() {
    return ReactNodeViewRenderer(ItemComponent, { selectedOnTextSelection: true })
  },
})

const Widget = Node.create({
  name: 'widget',
  group: 'block',
  atom: true,

  parseHTML() {
    return [{ tag: 'div[data-type="widget"]' }]
  },

  renderHTML() {
    return ['div', { 'data-type': 'widget' }]
  },

  addNodeView() {
    return ReactNodeViewRenderer(WidgetComponent)
  },
})

const createEditorWithContainers = ({ selectedOnTextSelection = false } = {}) => {
  return new Editor({
    extensions: [
      Document,
      Paragraph,
      Text,
      selectedOnTextSelection ? ContainerWithTextSelection : Container,
      selectedOnTextSelection ? ItemWithTextSelection : Item,
    ],
    content:
      '<div data-type="container" id="a"><div data-type="item"><p>first</p></div></div>' +
      '<div data-type="container" id="b"><div data-type="item"><p>second</p></div></div>',
  })
}

const createEditorWithReactParagraph = () => {
  return new Editor({
    extensions: [Document, ReactParagraph, Text],
    content: '<p>Hello</p>',
  })
}

const createEditorWithWidget = () => {
  return new Editor({
    extensions: [Document, Paragraph, Text, Widget],
    content: '<p>abc</p><div data-type="widget"></div>',
  })
}

const flushMicrotasks = async () => {
  await act(async () => {
    await Promise.resolve()
  })
}

const renderEditor = async (editor: Editor) => {
  const result = render(
    React.createElement(EditorView, { editor }, React.createElement(EditorContent)),
  )

  await flushMicrotasks()

  return result
}

const flushAnimationFrame = async () => {
  await act(async () => {
    await new Promise<void>(resolve => {
      requestAnimationFrame(() => resolve())
    })
  })
}

const clickReplace = (id: string) => {
  document
    .querySelector(`[data-testid="replace-${id}"]`)!
    .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
}

const getSelectedStates = (container: HTMLElement) => {
  return Array.from(container.querySelectorAll('[data-node-view-selected]'), element =>
    element.getAttribute('data-node-view-selected'),
  )
}

describe('ReactNodeViewRenderer', () => {
  afterEach(() => {
    renderedPositions.length = 0
    renderErrors.length = 0
    bumpHandles.clear()
    explodingIds.clear()
    selectionStateRenderCounts.clear()
    beforeReplace = undefined
    document.body.innerHTML = ''
  })

  it('returns a valid fallback node view before EditorContent initializes', () => {
    let fallbackNodeView: ProseMirrorNodeView | undefined
    const FallbackParagraph = Paragraph.extend({
      addNodeView() {
        const renderNodeView = ReactNodeViewRenderer(ReactParagraphComponent)

        return (props: NodeViewRendererProps) => {
          fallbackNodeView = renderNodeView(props)

          return fallbackNodeView
        }
      },
    })
    let editor: Editor | undefined

    expect(() => {
      editor = new Editor({
        extensions: [Document, FallbackParagraph, Text],
        content: '<p>Hello</p>',
      })
    }).not.toThrow()

    expect(fallbackNodeView?.dom).toBeInstanceOf(HTMLElement)
    expect(fallbackNodeView?.contentDOM).toBeNull()
    expect((fallbackNodeView?.update as (() => boolean) | undefined)?.()).toBe(false)
    expect(() => editor?.destroy()).not.toThrow()
  })

  it('renders nested node views and resolves getPos during render', async () => {
    const editor = createEditorWithContainers()
    const { container } = await renderEditor(editor)

    expect(container.querySelector('[data-node-view-wrapper]')).not.toBeNull()
    expect(renderedPositions.length).toBeGreaterThan(0)
    expect(renderedPositions).toContain(0)

    editor.destroy()
  })

  it('only selects the node view targeted by ProseMirror', async () => {
    const editor = createEditorWithContainers()
    const { container } = await renderEditor(editor)

    editor.commands.setNodeSelection(0)

    await flushAnimationFrame()

    expect(getSelectedStates(container)).toEqual(['true', 'false', 'false', 'false'])

    editor.destroy()
  })

  it('marks only node views containing the text selection as selectionInside', async () => {
    const editor = createEditorWithContainers()
    const { container } = await renderEditor(editor)

    editor.commands.setTextSelection(3)

    await flushMicrotasks()

    const selectionInsideStates = Array.from(
      container.querySelectorAll('[data-selection-inside]'),
      element => element.getAttribute('data-selection-inside'),
    )

    expect(selectionInsideStates).toEqual(['true', 'true', 'false', 'false'])

    const renderCounts = new Map(selectionStateRenderCounts)

    editor.commands.setTextSelection(4)

    await flushMicrotasks()

    expect(selectionStateRenderCounts).toEqual(renderCounts)

    editor.destroy()
  })

  it('keeps selectedOnTextSelection without rerendering an unchanged node view path', async () => {
    const editor = createEditorWithContainers({ selectedOnTextSelection: true })
    const { container } = await renderEditor(editor)

    editor.commands.selectAll()

    await flushMicrotasks()

    const initialRenderCounts = new Map(selectionStateRenderCounts)

    editor.commands.setTextSelection(3)

    await flushMicrotasks()

    expect(getSelectedStates(container)).toEqual(['true', 'true', 'false', 'false'])
    expect(selectionStateRenderCounts.get('container:first')).toBe(
      initialRenderCounts.get('container:first')! + 1,
    )
    expect(selectionStateRenderCounts.get('item:first')).toBe(
      initialRenderCounts.get('item:first')! + 1,
    )
    expect(selectionStateRenderCounts.get('container:second')).toBe(
      initialRenderCounts.get('container:second'),
    )
    expect(selectionStateRenderCounts.get('item:second')).toBe(
      initialRenderCounts.get('item:second'),
    )

    const renderCounts = new Map(selectionStateRenderCounts)

    editor.commands.setTextSelection(4)

    await flushMicrotasks()

    expect(selectionStateRenderCounts).toEqual(renderCounts)

    editor.destroy()
  })

  it('keeps a node selected when its NodeSelection moves to an internal text selection', async () => {
    const editor = createEditorWithContainers({ selectedOnTextSelection: true })
    const { container } = await renderEditor(editor)

    editor.commands.setNodeSelection(0)
    await flushMicrotasks()

    const renderCount = selectionStateRenderCounts.get('container:first')!

    editor.commands.setTextSelection(3)
    await flushMicrotasks()

    const selectedState = container.querySelector('[data-node-view-selected]')!

    expect(selectedState.getAttribute('data-node-view-selected')).toBe('true')
    expect(selectionStateRenderCounts.get('container:first')).toBe(renderCount + 1)

    editor.destroy()
  })

  it('deselects a node when its NodeSelection moves to an external text selection', async () => {
    const editor = createEditorWithContainers({ selectedOnTextSelection: true })
    const { container } = await renderEditor(editor)

    editor.commands.setNodeSelection(0)
    await flushMicrotasks()

    const secondContainerPosition = editor.state.doc.firstChild!.nodeSize

    editor.commands.setTextSelection(secondContainerPosition + 3)
    await flushMicrotasks()

    expect(getSelectedStates(container)).toEqual(['false', 'false', 'true', 'true'])

    editor.destroy()
  })

  it('keeps new React paragraph content connected while its portal is queued', async () => {
    const editor = createEditorWithReactParagraph()
    const { container } = await renderEditor(editor)

    editor.commands.setTextSelection(6)
    editor.commands.splitBlock()

    const secondParagraphPosition = editor.state.doc.firstChild!.nodeSize

    expect(editor.state.selection.from).toBe(secondParagraphPosition + 1)

    const contentElements = container.querySelectorAll('[data-node-view-content-react]')

    expect(contentElements).toHaveLength(2)
    expect(contentElements[1].isConnected).toBe(true)

    editor.commands.insertContent('Second')

    expect(editor.state.doc.child(0).textContent).toBe('Hello')
    expect(editor.state.doc.child(1).textContent).toBe('Second')

    await flushMicrotasks()

    expect(contentElements[1].parentElement?.hasAttribute('data-node-view-content')).toBe(true)

    editor.destroy()
  })

  it('keeps resolving getPos accurately even if pmViewDesc children are mutated', async () => {
    const editor = createEditorWithContainers()
    const { container } = await renderEditor(editor)

    const desc = (container.querySelector('.react-renderer') as any).pmViewDesc
    const siblings = desc.parent.children

    siblings.splice(siblings.indexOf(desc), 1)

    renderedPositions.length = 0

    await act(async () => {
      bumpHandles.get('a')?.()
    })

    // put the tree back so teardown works on a consistent view
    siblings.unshift(desc)

    expect(renderErrors).toEqual([])
    expect(renderedPositions).toEqual([0])

    editor.destroy()
  })

  it('does not select the node view when the selection covers its former position', async () => {
    const editor = createEditorWithWidget()
    const { container } = await renderEditor(editor)

    // The widget starts at position 5 and moves to 8 when text is typed above it.
    editor.commands.insertContentAt(4, 'def')
    editor.commands.setTextSelection({ from: 5, to: 6 })

    await flushAnimationFrame()

    const widget = container.querySelector('.node-widget')!

    expect(widget.classList.contains('ProseMirror-selectednode')).toBe(false)

    editor.destroy()
  })

  it('selects the node view when it is selected at its new position', async () => {
    const editor = createEditorWithWidget()
    const { container } = await renderEditor(editor)

    editor.commands.insertContentAt(4, 'def')
    editor.commands.setNodeSelection(8)

    await flushAnimationFrame()

    const widget = container.querySelector('.node-widget')!

    expect(widget.classList.contains('ProseMirror-selectednode')).toBe(true)

    editor.destroy()
  })

  it('does not crash when node views are created while React has pending updates', async () => {
    const editor = createEditorWithContainers()
    const { container } = await renderEditor(editor)

    expect(() => clickReplace('b')).not.toThrow()

    await flushMicrotasks()

    // getPos must not throw while node views are replaced.
    expect(renderErrors).toEqual([])

    // The editor and the React tree must stay intact and usable.
    expect(editor.state.doc.firstChild?.attrs.id).toBe('fresh')
    expect(container.querySelector('.tiptap')).not.toBeNull()
    expect(
      editor.commands.insertContentAt(editor.state.doc.content.size, { type: 'paragraph' }),
    ).toBe(true)

    editor.destroy()
  })

  it('renders node views without React warnings when setContent runs inside an effect', async () => {
    const editor = createEditorWithWidget()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    const Example = () => {
      useEffect(() => {
        editor.commands.setContent(
          '<p>abc</p><div data-type="widget"></div><div data-type="widget"></div>',
        )
      }, [])

      return React.createElement(EditorView, { editor }, React.createElement(EditorContent))
    }

    const { container } = render(React.createElement(Example))

    await flushMicrotasks()

    expect(error.mock.calls).toEqual([])
    expect(container.querySelectorAll('[data-node-view-wrapper]')).toHaveLength(2)

    error.mockRestore()
    editor.destroy()
  })

  it('keeps the editor intact when an error boundary catches a throwing node view', async () => {
    const editor = createEditorWithContainers()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let caughtError: unknown

    class ErrorBoundary extends React.Component<
      { children: React.ReactNode },
      { hasError: boolean }
    > {
      state = { hasError: false }

      static getDerivedStateFromError() {
        return { hasError: true }
      }

      componentDidCatch(error: Error) {
        caughtError = error
      }

      render() {
        return this.state.hasError
          ? React.createElement('div', null, 'fallback')
          : this.props.children
      }
    }

    render(
      React.createElement(
        ErrorBoundary,
        null,
        React.createElement(EditorView, { editor }, React.createElement(EditorContent)),
      ),
    )
    await flushMicrotasks()

    beforeReplace = () => {
      explodingIds.add('a')
      bumpHandles.get('a')?.()
    }

    expect(() => clickReplace('b')).not.toThrow()
    await flushMicrotasks()

    expect(caughtError).toBeInstanceOf(Error)
    expect((caughtError as Error).message).toBe('render bomb in container a')

    // The ProseMirror transaction still completes even when a sibling component throws.
    expect(editor.state.doc.firstChild?.attrs.id).toBe('fresh')
    expect(
      editor.commands.insertContentAt(editor.state.doc.content.size, { type: 'paragraph' }),
    ).toBe(true)

    errorSpy.mockRestore()
    editor.destroy()
  })

  it('resets drag state after mouseup on a draggable node view handle', async () => {
    const DraggableComponent = () =>
      React.createElement(
        NodeViewWrapper,
        null,
        React.createElement('span', { 'data-drag-handle': '', 'data-testid': 'handle' }, 'Drag'),
      )

    const DraggableNode = Node.create({
      name: 'draggableWidget',
      group: 'block',
      atom: true,
      draggable: true,
      parseHTML: () => [{ tag: 'draggable-widget' }],
      renderHTML: () => ['draggable-widget'],
      addNodeView: () => ReactNodeViewRenderer(DraggableComponent),
    })

    const editor = new Editor({
      extensions: [Document, Paragraph, Text, DraggableNode],
      content: '<draggable-widget></draggable-widget>',
    })

    const { container } = await renderEditor(editor)
    const outer = container.querySelector('.node-draggableWidget') as HTMLElement & {
      pmViewDesc?: { spec?: { stopEvent?: (event: Event) => boolean } }
    }
    const handle = container.querySelector('[data-testid="handle"]') as HTMLElement

    const spec = outer.pmViewDesc?.spec
    expect(spec?.stopEvent).toBeTypeOf('function')

    const mousedown = new MouseEvent('mousedown', { bubbles: true })
    Object.defineProperty(mousedown, 'target', { value: handle })
    // Mousedown on a drag handle sets isDragging = true and lets ProseMirror handle it (returns false).
    expect(spec?.stopEvent?.(mousedown)).toBe(false)

    // Mouseup on document must reset the shared isDraggingRef back to false.
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))

    const dragEvent = new Event('dragstart', { bubbles: true, cancelable: true })
    Object.defineProperty(dragEvent, 'target', { value: outer })
    expect(spec?.stopEvent?.(dragEvent)).toBe(false)
    expect(dragEvent.defaultPrevented).toBe(true)

    editor.destroy()
  })

  it('does not duplicate ProseMirror-selectednode class on selected node views', async () => {
    const editor = createEditorWithWidget()
    const { container } = await renderEditor(editor)

    editor.commands.setNodeSelection(5)
    await flushAnimationFrame()

    const widget = container.querySelector('.node-widget')!
    const selectedClasses = widget.className
      .split(/\s+/)
      .filter(name => name === 'ProseMirror-selectednode')

    expect(selectedClasses).toEqual(['ProseMirror-selectednode'])

    editor.destroy()
  })
})
