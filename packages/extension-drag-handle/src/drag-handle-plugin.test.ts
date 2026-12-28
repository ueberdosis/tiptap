import { Editor, Node as TiptapNode } from '@tiptap/core'
import Blockquote from '@tiptap/extension-blockquote'
import Document from '@tiptap/extension-document'
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import type { Node } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DragHandle } from './drag-handle.js'
import type { NestedOptions } from './types/options.js'

const Drawing = TiptapNode.create({
  name: 'drawing',
  group: 'block',
  atom: true,
  renderHTML: () => ['http://www.w3.org/2000/svg svg'],
})

const Badge = TiptapNode.create({
  name: 'badge',
  group: 'inline',
  inline: true,
  atom: true,
  renderHTML: () => ['span'],
})

describe('nested drag handle target', () => {
  let editor: Editor
  let handle: HTMLElement
  let target: Node | null
  const onNodeChange = vi.fn(({ node }: { node: Node | null }) => {
    target = node
  })

  beforeEach(() => {
    editor = createEditor()

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 320, 40),
    )
  })

  afterEach(() => {
    editor.destroy()
    vi.restoreAllMocks()
  })

  function createEditor(nested?: NestedOptions) {
    handle = document.createElement('div')
    target = null

    return new Editor({
      element: document.body,
      extensions: [
        Document,
        Paragraph,
        Text,
        BulletList,
        OrderedList,
        ListItem,
        Blockquote,
        Drawing,
        Badge,
        DragHandle.configure({
          render: () => handle,
          nested: { edgeDetection: 'none', ...nested },
          onNodeChange,
        }),
      ],
      content: '<ul><li><p>Alpha</p></li><li><p>Bravo</p></li><li><p>Charlie</p></li></ul>',
    })
  }

  function findItemPos(text: string) {
    let itemPos = -1

    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === 'listItem' && node.textContent === text) {
        itemPos = pos
      }
    })

    return itemPos
  }

  async function hoverItem(text: string) {
    const inside = findItemPos(text)

    await hoverAt({ pos: inside + 2, inside })
  }

  async function hoverAt(posInfo: { pos: number; inside: number }) {
    vi.spyOn(editor.view, 'posAtCoords').mockReturnValue(posInfo)
    editor.view.dom.dispatchEvent(
      new MouseEvent('mousemove', { bubbles: true, clientX: 20, clientY: 20 }),
    )
    await new Promise(resolve => requestAnimationFrame(resolve))
  }

  it.each([
    { name: 'text changes in another item', change: () => editor.state.tr.insertText('!', 8) },
    {
      name: 'an item is added before it',
      change: () => {
        const { listItem, paragraph } = editor.schema.nodes

        return editor.state.tr.insert(1, listItem.create(null, paragraph.create()))
      },
    },
    {
      name: 'the item before it is removed',
      change: () => editor.state.tr.delete(findItemPos('Alpha'), findItemPos('Bravo')),
    },
  ])('stays on the hovered item when $name', async ({ change }) => {
    await hoverItem('Bravo')

    editor.view.dispatch(change())

    expect(target?.type.name).toBe('listItem')
    expect(target?.textContent).toBe('Bravo')
  })

  it('stays on a hovered SVG node when a node is added before it', async () => {
    editor.commands.setContent([{ type: 'drawing' }, { type: 'paragraph' }])
    await hoverAt({ pos: 0, inside: 0 })
    onNodeChange.mockClear()

    editor.view.dispatch(editor.state.tr.insert(0, editor.schema.nodes.paragraph.create()))

    expect(onNodeChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ node: editor.state.doc.child(1), pos: 2 }),
    )
  })

  it.each<{ name: string; hovered: string; change: (tr: Transaction, pos: number) => Transaction }>(
    [
      {
        name: 'is merged into the text before it',
        hovered: 'Bravo',
        change: (tr, pos) => tr.join(pos, 2),
      },
      {
        name: 'is merged and starts with an inline node',
        hovered: 'Bravo',
        change: (tr, pos) => tr.insert(pos + 2, editor.schema.nodes.badge.create()).join(pos, 2),
      },
      {
        name: 'was the last one and is deleted',
        hovered: 'Charlie',
        change: (tr, pos) => tr.delete(pos, pos + tr.doc.nodeAt(pos)!.nodeSize),
      },
    ],
  )('hides the handle when the hovered item $name', async ({ hovered, change }) => {
    await hoverItem(hovered)
    expect(handle.style.visibility).toBe('')

    editor.view.dispatch(change(editor.state.tr, findItemPos(hovered)))

    expect(handle.style.visibility).toBe('hidden')
    expect(target).toBeNull()
  })

  it('moves to the list item when the hovered paragraph becomes a list', async () => {
    editor.commands.setContent('<p>Intro</p>')
    await hoverAt({ pos: 1, inside: 0 })

    editor.commands.toggleBulletList()

    expect(target?.type.name).toBe('listItem')
    expect(target?.textContent).toBe('Intro')
  })

  it('moves past a new list item that a custom rule excludes', async () => {
    editor.destroy()
    editor = createEditor({
      rules: [
        {
          id: 'excludeListItem',
          evaluate: ({ node }) => (node.type.name === 'listItem' ? 1000 : 0),
        },
      ],
    })
    editor.commands.setContent('<blockquote><p>Intro</p></blockquote>')
    await hoverAt({ pos: 2, inside: 1 })
    expect(target?.type.name).toBe('paragraph')

    editor.commands.toggleBulletList()

    expect(target?.type.name).toBe('blockquote')
  })

  it('hides the handle when the list is no longer an allowed container', async () => {
    editor.destroy()
    editor = createEditor({ allowedContainers: ['bulletList'] })
    await hoverItem('Bravo')
    expect(target?.textContent).toBe('Bravo')

    editor.commands.setTextSelection(findItemPos('Bravo') + 2)
    editor.commands.toggleOrderedList()

    expect(handle.style.visibility).toBe('hidden')
    expect(target).toBeNull()
  })

  it('stays on a hovered block whose first child can also be dragged', async () => {
    editor.destroy()
    editor = createEditor({
      rules: [
        {
          id: 'preferParent',
          evaluate: ({ node }) => (node.type.name === 'drawing' ? 500 : 0),
        },
      ],
    })
    editor.commands.setContent([
      { type: 'blockquote', content: [{ type: 'drawing' }] },
      { type: 'paragraph' },
    ])
    await hoverAt({ pos: 1, inside: 1 })
    expect(target?.type.name).toBe('blockquote')

    editor.view.dispatch(editor.state.tr.insertText('!', editor.state.doc.content.size - 1))

    expect(target?.type.name).toBe('blockquote')
  })

  it('hides a locked handle on unlock when the hovered item was deleted', async () => {
    await hoverItem('Charlie')
    editor.commands.lockDragHandle()

    const pos = findItemPos('Charlie')

    editor.view.dispatch(editor.state.tr.delete(pos, pos + target!.nodeSize))

    expect(handle.style.visibility).toBe('')
    expect(target).toBeNull()

    editor.commands.unlockDragHandle()

    expect(handle.style.visibility).toBe('hidden')
  })

  it('keeps the handle visible on unlock when the hovered item is still there', async () => {
    await hoverItem('Bravo')
    editor.commands.lockDragHandle()
    editor.commands.unlockDragHandle()

    expect(handle.style.visibility).toBe('')
    expect(target?.textContent).toBe('Bravo')
  })

  it('shows the handle on the same item again after a drag ends', async () => {
    await hoverItem('Bravo')
    handle.dispatchEvent(new DragEvent('dragend'))
    expect(handle.style.visibility).toBe('hidden')

    await hoverItem('Bravo')

    expect(handle.style.visibility).toBe('')
    expect(target?.textContent).toBe('Bravo')
  })
})
