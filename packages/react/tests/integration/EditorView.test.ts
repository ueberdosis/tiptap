import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { Editor, Extension, Mark, Node } from '@tiptap/core'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Plugin } from '@tiptap/pm/state'
import StarterKit from '@tiptap/starter-kit'
import React, { createContext, Suspense, startTransition, useContext, useState } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { useEditorContext } from '../../src/Context.js'
import { EditorContent } from '../../src/EditorContent.js'
import { EditorView } from '../../src/EditorView.js'
import { BubbleMenu } from '../../src/menus/BubbleMenu.js'
import { FloatingMenu } from '../../src/menus/FloatingMenu.js'
import { NodeViewContent } from '../../src/NodeViewContent.js'
import { NodeViewWrapper } from '../../src/NodeViewWrapper.js'
import { ReactNodeViewRenderer } from '../../src/ReactNodeViewRenderer.js'
import { ReactRenderer } from '../../src/ReactRenderer.js'
import type { ReactNodeViewProps } from '../../src/types.js'
import { useEditor } from '../../src/useEditor.js'
import { useEditorEffect } from '../../src/useEditorEffect.js'
import { useEditorEventCallback } from '../../src/useEditorEventCallback.js'
import { useEditorState } from '../../src/useEditorState.js'

const h = React.createElement

afterEach(() => {
  cleanup()
  document.head.innerHTML = ''
  document.body.innerHTML = ''
})

describe('EditorView and EditorContent V4 API', () => {
  it('renders ProseMirror document with merged classNames, role, dom.editor, and injectCSS', async () => {
    let editorRef: Editor | null = null

    function App() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Hello V4</p>',
        editorProps: {
          attributes: {
            class: 'from-editor-props',
            'data-custom': 'yes',
          },
        },
      })
      editorRef = editor

      return h(
        EditorView,
        { editor },
        h(EditorContent, { className: 'from-content', 'data-testid': 'editor-doc' } as any),
      )
    }

    const { getByTestId } = render(h(App))
    await act(async () => {})

    const docEl = getByTestId('editor-doc') as HTMLElement & { editor?: Editor }

    expect(docEl.textContent).toBe('Hello V4')
    expect(docEl.getAttribute('role')).toBe('textbox')
    expect(docEl.getAttribute('data-custom')).toBe('yes')
    expect(docEl.classList.contains('ProseMirror')).toBe(true)
    expect(docEl.classList.contains('tiptap')).toBe(true)
    expect(docEl.classList.contains('from-editor-props')).toBe(true)
    expect(docEl.classList.contains('from-content')).toBe(true)
    expect(docEl.editor).toBe(editorRef)
    expect(document.head.querySelector('style[data-tiptap-style]')).not.toBeNull()
  })

  it('handles editor={null} gracefully without crashing', () => {
    const { container } = render(h(EditorView, { editor: null }, h(EditorContent)))

    expect(container.innerHTML).toBe('')
  })

  it('throws a clear error when EditorContent is rendered outside EditorView', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(h(EditorContent))).toThrow(
      '<EditorContent /> must be rendered inside an <EditorView> component.',
    )

    errorSpy.mockRestore()
  })

  it('provides editor via useEditorContext and supports optional editor in useEditorState', async () => {
    function Toolbar() {
      const { editor } = useEditorContext()
      const text = useEditorState({
        selector: ({ editor: current }) => current?.getText() ?? '',
      })

      return h(
        'div',
        null,
        h('span', { 'data-testid': 'toolbar-text' }, text),
        h(
          'button',
          {
            type: 'button',
            'data-testid': 'append-btn',
            onClick: () => editor?.commands.insertContent('!'),
          },
          'Append',
        ),
      )
    }

    function App() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Start</p>',
      })

      return h(EditorView, { editor }, h(Toolbar), h(EditorContent))
    }

    const { getByTestId } = render(h(App))
    await act(async () => {})

    expect(getByTestId('toolbar-text').textContent).toBe('Start')

    fireEvent.click(getByTestId('append-btn'))

    expect(getByTestId('toolbar-text').textContent).toBe('!Start')
  })

  it('runs useEditorEffect even when placed before EditorContent and supports useEditorEventCallback', async () => {
    const effectSeen: string[] = []
    const callbackSeen: string[] = []

    function SiblingTools() {
      useEditorEffect(editor => {
        effectSeen.push(editor.getText())
      }, [])

      const handleClick = useEditorEventCallback((editor, suffix: string) => {
        callbackSeen.push(`${editor.getText()}${suffix}`)
      })

      return h(
        'button',
        { type: 'button', 'data-testid': 'event-btn', onClick: () => handleClick('!') },
        'Run',
      )
    }

    function App() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Hooks</p>',
      })

      return h(EditorView, { editor }, h(SiblingTools), h(EditorContent))
    }

    const { getByTestId } = render(h(App))
    await act(async () => {})

    expect(effectSeen).toEqual(['Hooks'])

    fireEvent.click(getByTestId('event-btn'))
    expect(callbackSeen).toEqual(['Hooks!'])
  })

  it('preserves local React state in leaf NodeViews across updateAttributes calls', async () => {
    function CounterLeafView({
      node,
      updateAttributes,
      deleteNode,
      extension,
    }: ReactNodeViewProps) {
      const [localCount, setLocalCount] = useState(0)

      return h(
        NodeViewWrapper,
        { 'data-testid': 'counter-leaf' },
        h('span', { 'data-testid': 'attr-count' }, String(node.attrs.count)),
        h('span', { 'data-testid': 'local-count' }, String(localCount)),
        h('span', { 'data-testid': 'storage-val' }, String(extension.storage.label)),
        h(
          'button',
          {
            type: 'button',
            'data-testid': 'inc-local',
            onClick: () => setLocalCount(value => value + 1),
          },
          'Local',
        ),
        h(
          'button',
          {
            type: 'button',
            'data-testid': 'inc-attr',
            onClick: () => updateAttributes({ count: (node.attrs.count as number) + 1 }),
          },
          'Attr',
        ),
        h(
          'button',
          { type: 'button', 'data-testid': 'del-node', onClick: () => deleteNode() },
          'Delete',
        ),
      )
    }

    const CounterNode = Node.create({
      name: 'counterLeaf',
      group: 'block',
      atom: true,
      addStorage() {
        return { label: 'initial' }
      },
      addAttributes() {
        return { count: { default: 0 } }
      },
      parseHTML: () => [{ tag: 'counter-leaf' }],
      renderHTML: () => ['counter-leaf'],
      addNodeView() {
        return ReactNodeViewRenderer(CounterLeafView, {
          attrs: ({ node }) => ({ 'data-count': String(node.attrs.count) }),
        })
      },
    })

    let editorRef: Editor | null = null

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, CounterNode],
        content: '<counter-leaf></counter-leaf>',
      })
      editorRef = editor

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { getByTestId, queryByTestId, container } = render(h(App))
    await act(async () => {})

    expect(getByTestId('storage-val').textContent).toBe('initial')
    expect(container.querySelector('.node-counterLeaf')?.getAttribute('data-count')).toBe('0')

    fireEvent.click(getByTestId('inc-local'))
    fireEvent.click(getByTestId('inc-local'))
    expect(getByTestId('local-count').textContent).toBe('2')

    fireEvent.click(getByTestId('inc-attr'))
    expect(getByTestId('attr-count').textContent).toBe('1')
    expect(getByTestId('local-count').textContent).toBe('2')
    expect(container.querySelector('.node-counterLeaf')?.getAttribute('data-count')).toBe('1')
    ;(editorRef!.storage as any).counterLeaf.label = 'updated'
    fireEvent.click(getByTestId('inc-attr'))
    expect(getByTestId('storage-val').textContent).toBe('updated')

    fireEvent.click(getByTestId('del-node'))
    expect(queryByTestId('counter-leaf')).toBeNull()
  })

  it('flows React Context from a parent NodeView to nested child NodeViews', async () => {
    const NestingContext = createContext('none')

    function ParentBox() {
      return h(
        NodeViewWrapper,
        null,
        h(NestingContext.Provider, { value: 'from-parent-node-view' }, h(NodeViewContent)),
      )
    }

    function ChildBadge() {
      const value = useContext(NestingContext)
      return h(NodeViewWrapper, { 'data-testid': 'nested-ctx' }, value)
    }

    const ParentNode = Node.create({
      name: 'parentBox',
      group: 'block',
      content: 'childBadge+',
      parseHTML: () => [{ tag: 'parent-box' }],
      renderHTML: () => ['parent-box', 0],
      addNodeView: () => ReactNodeViewRenderer(ParentBox),
    })

    const ChildNode = Node.create({
      name: 'childBadge',
      group: 'block',
      atom: true,
      parseHTML: () => [{ tag: 'child-badge' }],
      renderHTML: () => ['child-badge'],
      addNodeView: () => ReactNodeViewRenderer(ChildBadge),
    })

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, ParentNode, ChildNode],
        content: '<parent-box><child-badge></child-badge></parent-box>',
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { getByTestId } = render(h(App))
    await act(async () => {})

    expect(getByTestId('nested-ctx').textContent).toBe('from-parent-node-view')
  })

  it('renders vanilla JS addNodeView alongside ReactNodeViewRenderer', async () => {
    const VanillaNode = Node.create({
      name: 'vanillaNode',
      group: 'block',
      atom: true,
      parseHTML: () => [{ tag: 'vanilla-node' }],
      renderHTML: () => ['vanilla-node'],
      addNodeView() {
        return () => {
          const dom = document.createElement('div')
          dom.setAttribute('data-testid', 'vanilla-node')
          dom.textContent = 'Vanilla View'
          return { dom }
        }
      },
    })

    const ReactNode = Node.create({
      name: 'reactNode',
      group: 'block',
      atom: true,
      parseHTML: () => [{ tag: 'react-node' }],
      renderHTML: () => ['react-node'],
      addNodeView() {
        return ReactNodeViewRenderer(() =>
          h(NodeViewWrapper, { 'data-testid': 'react-node' }, 'React View'),
        )
      },
    })

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, VanillaNode, ReactNode],
        content: '<vanilla-node></vanilla-node><react-node></react-node>',
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { getByTestId } = render(h(App))
    await act(async () => {})

    expect(getByTestId('vanilla-node').textContent).toBe('Vanilla View')
    expect(getByTestId('react-node').textContent).toBe('React View')
  })

  it('inherits React Context inside ReactRenderer portals', async () => {
    const ThemeContext = createContext('light')
    let editorRef: Editor | null = null

    function Popup() {
      const theme = useContext(ThemeContext)
      return h('span', { 'data-testid': 'portal-theme' }, theme)
    }

    function App() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Portal</p>',
      })
      editorRef = editor

      return h(
        ThemeContext.Provider,
        { value: 'dark' },
        h(EditorView, { editor }, h(EditorContent)),
      )
    }

    render(h(App))
    await act(async () => {})

    const renderer = new ReactRenderer(Popup, { editor: editorRef! })
    document.body.appendChild(renderer.element)

    await act(async () => {
      await Promise.resolve()
    })

    expect(renderer.element.querySelector('[data-testid="portal-theme"]')?.textContent).toBe('dark')
    renderer.destroy()
  })

  it('registers BubbleMenu and FloatingMenu plugins via EditorView context', async () => {
    let editorRef: Editor | null = null

    function App() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Menus</p>',
      })
      editorRef = editor

      return h(
        EditorView,
        { editor },
        h(BubbleMenu, { pluginKey: 'testBubble' }, h('button', { type: 'button' }, 'Bold')),
        h(FloatingMenu, { pluginKey: 'testFloating' }, h('button', { type: 'button' }, 'Heading')),
        h(EditorContent),
      )
    }

    const { unmount } = render(h(App))
    await act(async () => {})

    const pluginKeys = editorRef!.state.plugins.map(plugin => (plugin as any).key as string)
    expect(pluginKeys.some(key => key.startsWith('testBubble$'))).toBe(true)
    expect(pluginKeys.some(key => key.startsWith('testFloating$'))).toBe(true)

    unmount()
  })

  it('renders initial document HTML during SSR without immediatelyRender: false', () => {
    function ServerApp() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Server Rendered</p>',
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const html = renderToString(h(ServerApp))

    expect(html).toContain('Server Rendered')
    expect(html).toContain('ProseMirror')
    expect(html).toContain('tiptap')
  })

  it('supports reorderSiblings command while preserving React node view state', async () => {
    function StatefulCard({ node }: ReactNodeViewProps) {
      const [tag] = useState(() => `mounted-${node.attrs.id}`)

      return h(NodeViewWrapper, { 'data-testid': `card-${node.attrs.id}` }, h('span', null, tag))
    }

    const CardNode = Node.create({
      name: 'card',
      group: 'block',
      atom: true,
      addAttributes: () => ({ id: { default: '' } }),
      parseHTML: () => [{ tag: 'div[data-card]' }],
      renderHTML: ({ HTMLAttributes }) => ['div', { ...HTMLAttributes, 'data-card': '' }],
      addNodeView: () => ReactNodeViewRenderer(StatefulCard),
    })

    let editorRef: Editor | null = null

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, CardNode],
        content: '<div data-card id="first"></div><div data-card id="second"></div>',
      })
      editorRef = editor

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const firstElBefore = container.querySelector('[data-testid="card-first"]')

    act(() => {
      editorRef!.commands.reorderSiblings(0, [1, 0])
    })

    const cards = Array.from(container.querySelectorAll('[data-testid^="card-"]'))
    expect(cards.map(el => el.getAttribute('data-testid'))).toEqual(['card-second', 'card-first'])
    expect(cards[1]).toBe(firstElBefore)
  })

  it('renders BubbleMenu and FloatingMenu cleanly during SSR without document', () => {
    const originalDocument = globalThis.document
    vi.stubGlobal('document', undefined)

    try {
      function ServerApp() {
        const editor = useEditor({
          extensions: [StarterKit],
          content: '<p>SSR Menus</p>',
        })

        return h(
          EditorView,
          { editor },
          h(BubbleMenu, { pluginKey: 'ssrBubble' }, h('button', { type: 'button' }, 'Bold')),
          h(FloatingMenu, { pluginKey: 'ssrFloating' }, h('button', { type: 'button' }, 'H1')),
          h(EditorContent),
        )
      }

      const html = renderToString(h(ServerApp))
      expect(html).toContain('SSR Menus')
    } finally {
      vi.stubGlobal('document', originalDocument)
    }
  })

  it('preserves both editor states when switching the editor prop on EditorView', async () => {
    const editorA = new Editor({
      element: null,
      extensions: [StarterKit],
      content: '<p>Editor A</p>',
    })
    const editorB = new Editor({
      element: null,
      extensions: [StarterKit],
      content: '<p>Editor B</p>',
    })

    const { rerender, container } = render(h(EditorView, { editor: editorA }, h(EditorContent)))
    await act(async () => {})
    expect(container.textContent).toBe('Editor A')

    rerender(h(EditorView, { editor: editorB }, h(EditorContent)))
    await act(async () => {})
    expect(container.textContent).toBe('Editor B')

    expect(editorA.getText()).toBe('Editor A')
    expect(editorB.getText()).toBe('Editor B')

    rerender(h(EditorView, { editor: editorA }, h(EditorContent)))
    await act(async () => {})
    expect(container.textContent).toBe('Editor A')

    editorA.destroy()
    editorB.destroy()
  })

  it('does not pass a destroyed editor to useEditorState when useEditor recreates on deps change', async () => {
    const seenDestroyed: boolean[] = []

    function App({ dep }: { dep: number }) {
      const editor = useEditor(
        {
          extensions: [StarterKit],
          content: `<p>Doc ${dep}</p>`,
        },
        [dep],
      )

      const canBold = useEditorState({
        editor,
        selector: ({ editor: current }) => {
          seenDestroyed.push(current.isDestroyed)
          return current.can().toggleBold()
        },
      })

      return h(
        EditorView,
        { editor },
        h('span', { 'data-testid': 'can-bold' }, String(canBold)),
        h(EditorContent),
      )
    }

    const { rerender, getByTestId } = render(h(App, { dep: 1 }))
    await act(async () => {})
    expect(getByTestId('can-bold').textContent).toBe('true')

    rerender(h(App, { dep: 2 }))
    await act(async () => {})
    expect(getByTestId('can-bold').textContent).toBe('true')
    expect(seenDestroyed.every(destroyed => destroyed === false)).toBe(true)
  })

  it('re-runs useEditorEffect when EditorContent conditionally unmounts and remounts', async () => {
    const mounts: string[] = []

    function Watcher() {
      useEditorEffect(editor => {
        mounts.push(editor.getText())
      }, [])
      return null
    }

    function App({ showContent }: { showContent: boolean }) {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Toggle</p>',
      })

      return h(EditorView, { editor }, h(Watcher), showContent ? h(EditorContent) : null)
    }

    const { rerender } = render(h(App, { showContent: true }))
    await act(async () => {})
    expect(mounts).toEqual(['Toggle'])

    rerender(h(App, { showContent: false }))
    await act(async () => {})

    rerender(h(App, { showContent: true }))
    await act(async () => {})
    expect(mounts).toEqual(['Toggle', 'Toggle'])
  })

  it('keeps useEditorEventCallback fresh when EditorView is static', async () => {
    const calls: string[] = []

    function StaticButton({ label }: { label: string }) {
      const onClick = useEditorEventCallback(editor => {
        calls.push(`${label}:${editor.getText()}`)
      })

      return h('button', { type: 'button', 'data-testid': 'static-btn', onClick }, label)
    }

    function App({ label }: { label: string }) {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Static</p>',
      })

      return h(EditorView, { editor, static: true }, h(StaticButton, { label }), h(EditorContent))
    }

    const { rerender, getByTestId } = render(h(App, { label: 'first' }))
    fireEvent.click(getByTestId('static-btn'))
    expect(calls).toEqual(['first:Static'])

    rerender(h(App, { label: 'second' }))
    fireEvent.click(getByTestId('static-btn'))
    expect(calls).toEqual(['first:Static', 'second:Static'])
  })

  it('renders TaskItem as a direct li child of ul[data-type="taskList"] without wrapper div', async () => {
    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content:
          '<ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>Todo</p></li></ul>',
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const directDiv = container.querySelector('.tiptap ul[data-type="taskList"] > li > div')
    expect(directDiv).not.toBeNull()
    expect(directDiv?.textContent).toBe('Todo')
  })

  it('respects TaskItem onReadOnlyChecked return value without snapping back', async () => {
    const onReadOnlyChecked = vi.fn(() => true)

    function App() {
      const editor = useEditor({
        editable: false,
        extensions: [
          Document,
          Paragraph,
          Text,
          TaskList,
          TaskItem.configure({ onReadOnlyChecked }),
        ],
        content:
          '<ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>Read only</p></li></ul>',
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const checkbox = container.querySelector('input[type="checkbox"]') as HTMLInputElement
    expect(checkbox.checked).toBe(false)

    fireEvent.click(checkbox)

    expect(onReadOnlyChecked).toHaveBeenCalledTimes(1)
    expect(checkbox.checked).toBe(true)
    expect(container.querySelector('li')?.getAttribute('data-checked')).toBe('true')
  })

  it('resets read-only TaskItem checked state after a text update', async () => {
    const onReadOnlyChecked = vi.fn(() => true)
    let editorRef: Editor | null = null

    function App() {
      const editor = useEditor({
        editable: false,
        extensions: [
          Document,
          Paragraph,
          Text,
          TaskList,
          TaskItem.configure({ onReadOnlyChecked }),
        ],
        content:
          '<ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>Before</p></li></ul>',
      })
      editorRef = editor

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const checkbox = container.querySelector('input[type="checkbox"]') as HTMLInputElement
    fireEvent.click(checkbox)
    expect(checkbox.checked).toBe(true)

    act(() => {
      editorRef!.view.dispatch(editorRef!.state.tr.insertText(' updated', 9))
    })

    expect(checkbox.checked).toBe(false)
    expect(container.querySelector('li')?.getAttribute('data-checked')).toBe('false')
  })

  it('binds editor.view as this for custom dispatchTransaction when enableExtensionDispatchTransaction is false', async () => {
    const receivers: unknown[] = []

    function App() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Hello</p>',
        enableExtensionDispatchTransaction: false,
        editorProps: {
          dispatchTransaction(transaction) {
            receivers.push(this)
            this.updateState(this.state.apply(transaction))
          },
        },
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const editorEl = container.querySelector('.tiptap') as HTMLElement & { editor?: Editor }
    const editor = editorEl.editor!

    act(() => {
      editor.view.dispatch(editor.state.tr.insertText(' world', 6))
    })

    expect(receivers).toEqual([editor.view])
    expect(editor.getText()).toBe('Hello world')
  })

  it('calls native addMarkView factory per mark span so factory state is not shared', async () => {
    let factoryCalls = 0

    const IsolatedMark = Mark.create({
      name: 'isolatedMark',
      parseHTML: () => [{ tag: 'span[data-isolated]' }],
      renderHTML: () => ['span', { 'data-isolated': '' }, 0],
      addMarkView() {
        factoryCalls += 1
        const instanceId = factoryCalls

        return () => {
          const dom = document.createElement('span')
          dom.setAttribute('data-mark-instance', String(instanceId))
          return { dom, contentDOM: dom }
        }
      },
    })

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, IsolatedMark],
        content: '<p><span data-isolated>One</span> middle <span data-isolated>Two</span></p>',
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const spans = Array.from(container.querySelectorAll('[data-mark-instance]'))
    expect(spans).toHaveLength(2)
    expect(spans[0].getAttribute('data-mark-instance')).not.toBe(
      spans[1].getAttribute('data-mark-instance'),
    )
  })

  it('refreshes outer wrapper attrs when a tracked node view moves', async () => {
    let editorRef: Editor | null = null

    function TrackedBox({ getPos }: ReactNodeViewProps) {
      return h(NodeViewWrapper, { 'data-testid': 'tracked-box' }, String(getPos()))
    }

    const TrackedNode = Node.create({
      name: 'trackedBox',
      group: 'block',
      atom: true,
      parseHTML: () => [{ tag: 'div[data-tracked-box]' }],
      renderHTML: () => ['div', { 'data-tracked-box': '' }],
      addNodeView() {
        return ReactNodeViewRenderer(TrackedBox, {
          trackNodeViewPosition: true,
          attrs: ({ node }) => {
            let foundPos = -1
            editorRef?.state.doc.descendants((candidate, pos) => {
              if (candidate === node) {
                foundPos = pos
                return false
              }
            })
            return { 'data-pos': String(foundPos) }
          },
        })
      },
    })

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, TrackedNode],
        content: '<div data-tracked-box></div>',
      })
      editorRef = editor

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const wrapper = container.querySelector('.node-trackedBox')
    expect(wrapper?.getAttribute('data-pos')).toBe('0')

    act(() => {
      editorRef!.commands.insertContentAt(0, '<p>Above</p>')
    })

    expect(container.querySelector('.node-trackedBox')?.getAttribute('data-pos')).toBe('7')
  })

  it('hydrates BubbleMenu and FloatingMenu before EditorContent without recoverable errors', async () => {
    const recoverableErrors: unknown[] = []
    const jsonContent = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hydrated' }] }],
    }

    function HydrationApp({ editor }: { editor: Editor }) {
      return h(
        EditorView,
        { editor },
        h(BubbleMenu, { pluginKey: 'hydrateBubble' }, h('button', { type: 'button' }, 'Bold')),
        h(FloatingMenu, { pluginKey: 'hydrateFloating' }, h('button', { type: 'button' }, 'H1')),
        h(EditorContent),
      )
    }

    const serverEditor = new Editor({
      element: null,
      extensions: [StarterKit],
      content: jsonContent,
    })
    const serverHtml = renderToString(h(HydrationApp, { editor: serverEditor }))
    serverEditor.destroy()

    const container = document.createElement('div')
    container.innerHTML = serverHtml
    document.body.appendChild(container)

    const clientEditor = new Editor({
      element: null,
      extensions: [StarterKit],
      content: jsonContent,
    })

    let root: ReturnType<typeof hydrateRoot> | null = null
    await act(async () => {
      root = hydrateRoot(container, h(HydrationApp, { editor: clientEditor }), {
        onRecoverableError: error => recoverableErrors.push(error),
      })
    })

    expect(recoverableErrors).toEqual([])
    const pluginKeys = clientEditor.state.plugins.map(plugin => (plugin as any).key as string)
    expect(pluginKeys.some(key => key.startsWith('hydrateBubble$'))).toBe(true)
    expect(pluginKeys.some(key => key.startsWith('hydrateFloating$'))).toBe(true)

    await act(async () => {
      root?.unmount()
    })
    clientEditor.destroy()
  })

  it('updates BubbleMenu options without triggering a React flushSync warning', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function App({ placement }: { placement: 'top' | 'bottom' }) {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Menu options</p>',
      })

      return h(
        EditorView,
        { editor },
        h(
          BubbleMenu,
          { pluginKey: 'placementBubble', options: { placement } },
          h('button', { type: 'button' }, 'Bold'),
        ),
        h(EditorContent),
      )
    }

    const { rerender } = render(h(App, { placement: 'top' }))
    await act(async () => {})

    rerender(h(App, { placement: 'bottom' }))
    await act(async () => {})

    const flushSyncWarnings = errorSpy.mock.calls.filter(args =>
      args.some(arg => typeof arg === 'string' && arg.includes('flushSync')),
    )
    expect(flushSyncWarnings).toEqual([])
    errorSpy.mockRestore()
  })

  it('does not throw during SSR when window is undefined and content is an HTML string', () => {
    const originalWindow = globalThis.window
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('window', undefined)

    try {
      function ServerApp({ immediatelyRender }: { immediatelyRender?: boolean }) {
        const editor = useEditor({
          extensions: [StarterKit],
          content: '<p>HTML SSR</p>',
          immediatelyRender,
        })

        return h(EditorView, { editor }, h(EditorContent))
      }

      expect(() => renderToString(h(ServerApp, {}))).not.toThrow()
      expect(() => renderToString(h(ServerApp, { immediatelyRender: true }))).not.toThrow()
    } finally {
      vi.stubGlobal('window', originalWindow)
      warnSpy.mockRestore()
    }
  })

  it('keeps reading the committed editor in useEditorState if a switch render suspends', async () => {
    const editorA = new Editor({
      element: null,
      extensions: [StarterKit],
      content: '<p>Alpha</p>',
    })
    const editorB = new Editor({
      element: null,
      extensions: [StarterKit],
      content: '<p>Alpha</p>',
    })

    let resolveSuspension: (() => void) | null = null
    let suspendNext = false
    const pendingPromise = new Promise<void>(resolve => {
      resolveSuspension = resolve
    })

    function SuspendingChild({ editor }: { editor: Editor }) {
      if (suspendNext && editor === editorB) {
        throw pendingPromise
      }
      return null
    }

    function Reader({ editor }: { editor: Editor }) {
      const text = useEditorState({
        editor,
        selector: ({ editor: active }) => active.getText(),
      })

      return h('div', { 'data-testid': 'reader-text' }, text, h(SuspendingChild, { editor }))
    }

    function App({ editor }: { editor: Editor }) {
      return h(Suspense, { fallback: h('div', null, 'Loading') }, h(Reader, { editor }))
    }

    const { getByTestId, rerender } = render(h(App, { editor: editorA }))
    await act(async () => {})
    expect(getByTestId('reader-text').textContent).toBe('Alpha')

    // Start a transition to editorB that suspends before committing.
    suspendNext = true
    act(() => {
      startTransition(() => {
        rerender(h(App, { editor: editorB }))
      })
    })

    // Mutate committed editorA; reader must read editorA rather than discarded editorB.
    act(() => {
      editorA.commands.setContent('<p>Alpha updated</p>')
    })

    expect(getByTestId('reader-text').textContent).toBe('Alpha updated')

    suspendNext = false
    resolveSuspension?.()
    await act(async () => {
      await pendingPromise
    })

    editorA.destroy()
    editorB.destroy()
  })

  it('preserves transactions dispatched by a plugin view during initial mount', async () => {
    const SyncOnMount = Extension.create({
      name: 'syncOnMount',
      addProseMirrorPlugins() {
        return [
          new Plugin({
            view(view) {
              view.dispatch(view.state.tr.insertText('Initial sync', 1))
              return {}
            },
          }),
        ]
      },
    })

    function App() {
      const editor = useEditor({
        extensions: [Document, Paragraph, Text, SyncOnMount],
      })

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    expect(container.querySelector('.tiptap')?.textContent).toBe('Initial sync')
  })

  it('runs useEditorEffect once with empty deps when placed after EditorContent', async () => {
    const runs = vi.fn()

    function TrailingEffect() {
      useEditorEffect(editor => {
        runs(editor.getText())
      }, [])

      return null
    }

    function App() {
      const editor = useEditor({
        extensions: [StarterKit],
        content: '<p>Trailing</p>',
      })

      return h(EditorView, { editor }, h(EditorContent), h(TrailingEffect))
    }

    render(h(App))
    await act(async () => {})

    expect(runs).toHaveBeenCalledTimes(1)
    expect(runs).toHaveBeenCalledWith('Trailing')
  })

  it('clears TaskItem read-only checked state when editor.setEditable(true) is called', async () => {
    let editorRef: Editor | null = null

    function App() {
      const editor = useEditor({
        editable: false,
        extensions: [
          Document,
          Paragraph,
          Text,
          TaskList,
          TaskItem.configure({ onReadOnlyChecked: () => true }),
        ],
        content:
          '<ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>Switch</p></li></ul>',
      })
      editorRef = editor

      return h(EditorView, { editor }, h(EditorContent))
    }

    const { container } = render(h(App))
    await act(async () => {})

    const checkbox = container.querySelector('input[type="checkbox"]') as HTMLInputElement
    fireEvent.click(checkbox)
    expect(checkbox.checked).toBe(true)

    act(() => {
      editorRef!.setEditable(true)
    })

    expect(checkbox.checked).toBe(false)
  })
})
