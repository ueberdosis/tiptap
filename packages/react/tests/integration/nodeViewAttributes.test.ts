import { act, render } from '@testing-library/react'
import { Editor, Extension, Node } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import TextAlign from '@tiptap/extension-text-align'
import { UndoRedo } from '@tiptap/extensions'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import type { DecorationAttrs } from '@tiptap/pm/view'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { ReactNodeViewProps, ReactNodeViewRendererOptions } from '@tiptap/react'
import {
  EditorContent,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from '@tiptap/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

let editor: Editor | undefined
let received: Record<string, any>[] = []

const ParagraphView = ({ HTMLAttributes }: ReactNodeViewProps) => {
  received.push(HTMLAttributes)

  return React.createElement(
    NodeViewWrapper,
    { 'data-align': HTMLAttributes.style ?? 'none' },
    React.createElement(NodeViewContent),
  )
}

const createDecorations = (...decorations: DecorationAttrs[]) =>
  Extension.create({
    name: 'testDecorations',
    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: new PluginKey('testDecorations'),
          props: {
            decorations: ({ doc }) =>
              DecorationSet.create(
                doc,
                decorations.map(attributes =>
                  Decoration.node(0, doc.firstChild!.nodeSize, attributes),
                ),
              ),
          },
        }),
      ]
    },
  })

const mountEditor = async (
  options: Partial<ReactNodeViewRendererOptions> = {},
  extensions: (Extension | Node)[] = [],
  content = '<p>Hello</p>',
) => {
  editor = new Editor({
    extensions: [
      Document,
      Text,
      UndoRedo,
      TextAlign.configure({ types: ['paragraph'] }),
      Paragraph.extend({
        addNodeView: () => ReactNodeViewRenderer(ParagraphView, options),
      }),
      ...extensions,
    ],
    content,
  })

  await act(async () => {
    render(React.createElement(EditorContent, { editor: editor! }))
  })
}

const run = (callback: () => void) => act(async () => callback())
const wrapper = () => editor!.view.dom.querySelector<HTMLElement>('[data-align]')!
const outer = () => editor!.view.dom.querySelector<HTMLElement>('.react-renderer')!

describe('React node view attributes', () => {
  afterEach(async () => {
    await run(() => editor?.destroy())
    editor = undefined
    received = []
    document.body.innerHTML = ''
  })

  describe('HTMLAttributes prop', () => {
    it('follows a command, an undo and a redo', async () => {
      await mountEditor()

      await run(() => editor!.commands.setTextAlign('center'))
      expect(wrapper().dataset.align).toBe('text-align: center')

      await run(() => editor!.commands.undo())
      expect(wrapper().dataset.align).toBe('none')

      await run(() => editor!.commands.redo())
      expect(wrapper().dataset.align).toBe('text-align: center')
    })

    it('keeps its reference while the node attributes stay the same', async () => {
      await mountEditor()

      await run(() => editor!.commands.setTextAlign('center'))
      const before = received.at(-1)
      const renders = received.length

      await run(() => editor!.commands.insertContentAt(1, 'Oh '))
      expect(received.length).toBeGreaterThan(renders)
      expect(received.at(-1)).toBe(before)
    })

    it('is current when a custom update option skipped the attribute change', async () => {
      await mountEditor({
        update: ({ oldNode, newNode, updateProps }) => {
          if (oldNode.textContent !== newNode.textContent) {
            updateProps()
          }
          return true
        },
      })

      await run(() => editor!.commands.setTextAlign('center'))
      expect(wrapper().dataset.align).toBe('none')

      await run(() => editor!.commands.insertContentAt(1, 'Oh '))
      expect(wrapper().dataset.align).toBe('text-align: center')
    })
  })

  it('resolves and renders attributes once when many node views change', async () => {
    const addGlobalAttributes = vi.fn()
    const renderHTML = vi.fn((attributes: Record<string, any>) => ({
      'data-mark': attributes.mark,
    }))
    const Marked = Extension.create({
      name: 'marked',
      addGlobalAttributes() {
        addGlobalAttributes()
        return [{ types: ['paragraph'], attributes: { mark: { default: null, renderHTML } } }]
      },
    })
    await mountEditor(
      { attrs: ({ HTMLAttributes }) => HTMLAttributes },
      [Marked],
      '<p>One</p><p>Two</p><p>Three</p>',
    )
    addGlobalAttributes.mockClear()
    renderHTML.mockClear()

    await run(() => {
      editor!.commands.selectAll()
      editor!.commands.updateAttributes('paragraph', { mark: 'yes' })
    })

    expect(editor!.view.dom.querySelectorAll('[data-mark="yes"]')).toHaveLength(3)
    expect(addGlobalAttributes).not.toHaveBeenCalled()
    expect(renderHTML).toHaveBeenCalledTimes(3)
  })

  describe('attrs option', () => {
    it('does not pass changes made by the function on to the component', async () => {
      await mountEditor({
        attrs: ({ HTMLAttributes }) => {
          const attributes = HTMLAttributes
          delete attributes.style
          return attributes
        },
      })

      await run(() => editor!.commands.setTextAlign('center'))
      expect(wrapper().dataset.align).toBe('text-align: center')
      expect(outer().hasAttribute('style')).toBe(false)
    })

    const passThrough: Partial<ReactNodeViewRendererOptions> = {
      attrs: ({ HTMLAttributes }) => HTMLAttributes,
    }

    it('removes an attribute the function no longer returns', async () => {
      await mountEditor({
        attrs: ({ node }): Record<string, string> =>
          node.attrs.textAlign ? { 'data-aligned': 'true' } : {},
      })

      await run(() => editor!.commands.setTextAlign('center'))
      expect(outer().dataset.aligned).toBe('true')

      await run(() => editor!.commands.undo())
      expect(outer().hasAttribute('data-aligned')).toBe(false)
    })

    it('removes the style after an undo', async () => {
      await mountEditor(passThrough)

      await run(() => editor!.commands.setTextAlign('center'))
      expect(outer().style.textAlign).toBe('center')

      await run(() => editor!.commands.undo())
      expect(outer().hasAttribute('style')).toBe(false)
    })

    it('removes a style that was present at mount', async () => {
      await mountEditor(passThrough, [], '<p style="text-align: center">Hello</p>')
      expect(outer().style.textAlign).toBe('center')

      await run(() => editor!.commands.unsetTextAlign())
      expect(outer().hasAttribute('style')).toBe(false)
    })

    it('keeps attributes the function never returned', async () => {
      await mountEditor(passThrough)

      outer().setAttribute('data-custom', 'app')
      await run(() => editor!.commands.setTextAlign('center'))
      await run(() => editor!.commands.undo())

      expect(outer().getAttribute('data-custom')).toBe('app')
    })

    it('restores the renderer classes and keeps added ones', async () => {
      await mountEditor({
        className: 'from-options',
        attrs: ({ node }): Record<string, string> =>
          node.attrs.textAlign ? { class: `aligned ${node.attrs.textAlign}` } : {},
      })
      const element = outer()

      await run(() => editor!.commands.setTextAlign('center'))
      element.classList.add('added-later')
      await run(() => editor!.commands.undo())

      expect([...element.classList].sort()).toEqual([
        'added-later',
        'from-options',
        'node-paragraph',
        'react-renderer',
      ])
    })

    it('keeps decoration attributes when the node attribute disappears', async () => {
      await mountEditor(passThrough, [
        createDecorations({ class: 'decorated', style: 'color: red', 'data-decorated': 'yes' }),
      ])
      const element = outer()

      await run(() => editor!.commands.setTextAlign('center'))
      await run(() => editor!.commands.undo())

      expect(element.style.textAlign).toBe('')
      expect(element.style.color).toBe('red')
      expect(element.classList.contains('decorated')).toBe(true)
      expect(element.dataset.decorated).toBe('yes')
    })

    it('keeps decoration values that equal the removed ones', async () => {
      const shared = { class: 'active', style: 'color: red', 'data-state': 'on' }
      await mountEditor(
        {
          attrs: ({ node }): Record<string, string> => (node.attrs.textAlign ? shared : {}),
        },
        [createDecorations(shared)],
      )

      await run(() => editor!.commands.setTextAlign('center'))
      await run(() => editor!.commands.undo())

      expect(outer().classList.contains('active')).toBe(true)
      expect(outer().style.color).toBe('red')
      expect(outer().dataset.state).toBe('on')
    })

    it('returns to decoration values that differ from the removed ones', async () => {
      await mountEditor(
        {
          attrs: ({ node }): Record<string, string> =>
            node.attrs.textAlign ? { style: 'color: blue', 'data-state': 'on' } : {},
        },
        [createDecorations({ style: 'color: red', 'data-state': 'off' })],
      )

      await run(() => editor!.commands.setTextAlign('center'))
      expect(outer().dataset.state).toBe('on')

      await run(() => editor!.commands.undo())
      expect(outer().style.color).toBe('red')
      expect(outer().dataset.state).toBe('off')
    })

    it('ignores undefined decoration values', async () => {
      await mountEditor(
        {
          attrs: ({ node }): Record<string, string> =>
            node.attrs.textAlign ? { title: 'aligned' } : {},
        },
        [createDecorations({ title: undefined })],
      )

      await run(() => editor!.commands.setTextAlign('center'))
      await run(() => editor!.commands.undo())

      expect(outer().hasAttribute('title')).toBe(false)
    })

    it('leaves the attributes of a decoration wrapper on the wrapper', async () => {
      await mountEditor(
        {
          attrs: ({ node }): Record<string, string> =>
            node.attrs.textAlign
              ? { class: 'aligned', style: 'color: blue', title: 'aligned' }
              : {},
        },
        [
          createDecorations(
            { class: 'inner' },
            { nodeName: 'section', class: 'highlight', style: 'color: red', title: 'wrapper' },
            { class: 'after-wrapper' },
          ),
        ],
      )

      await run(() => editor!.commands.setTextAlign('center'))
      await run(() => editor!.commands.undo())

      expect(outer().closest('section.highlight.after-wrapper')).not.toBeNull()
      expect(outer().className).toBe('react-renderer node-paragraph inner')
      expect(outer().hasAttribute('style')).toBe(false)
      expect(outer().hasAttribute('title')).toBe(false)
    })

    it.each<Record<string, string>>([
      { contenteditable: 'true', draggable: 'true' },
      { contentEditable: 'false', Draggable: 'true' },
    ])('restores the leaf node defaults when %o is no longer returned', async attributes => {
      const Leaf = Node.create({
        name: 'leaf',
        group: 'block',
        atom: true,
        addAttributes: () => ({ locked: { default: true } }),
        parseHTML: () => [{ tag: 'hr' }],
        renderHTML: () => ['hr'],
        addNodeView: () =>
          ReactNodeViewRenderer(() => React.createElement(NodeViewWrapper), {
            attrs: ({ node }): Record<string, string> => (node.attrs.locked ? attributes : {}),
          }),
      })
      await mountEditor({}, [Leaf], '<hr>')

      await run(() => editor!.view.dispatch(editor!.state.tr.setNodeAttribute(0, 'locked', false)))

      expect(editor!.state.doc.firstChild!.attrs.locked).toBe(false)
      expect(outer().getAttribute('contenteditable')).toBe('false')
      expect(outer().hasAttribute('draggable')).toBe(false)
    })

    it('ignores the case of attribute names', async () => {
      await mountEditor(
        {
          attrs: ({ node }): Record<string, string> =>
            node.attrs.textAlign
              ? { Class: 'aligned', Style: 'color: blue', tabindex: '1', Title: 'aligned' }
              : {},
        },
        [
          createDecorations({
            class: 'decorated',
            style: 'color: red',
            tabIndex: '0',
            title: 'deco',
          }),
        ],
      )

      const element = outer()

      await run(() => editor!.commands.setTextAlign('center'))
      expect(element.className).toBe('aligned')

      await run(() => editor!.commands.undo())
      expect(element.className).toBe('react-renderer node-paragraph decorated')
      expect(element.style.color).toBe('red')
      expect(element.getAttribute('tabindex')).toBe('0')
      expect(element.title).toBe('deco')
    })

    it('keeps a value that something else has overwritten', async () => {
      await mountEditor({
        attrs: ({ node }): Record<string, string> =>
          node.attrs.textAlign ? { title: 'aligned', style: 'color: red' } : {},
      })

      await run(() => editor!.commands.setTextAlign('center'))
      outer().title = 'app'
      outer().style.color = 'blue'
      await run(() => editor!.commands.undo())

      expect(outer().title).toBe('app')
      expect(outer().style.color).toBe('blue')
    })
  })
})
