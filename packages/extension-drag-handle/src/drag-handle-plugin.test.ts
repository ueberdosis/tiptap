import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import { BulletList, ListItem } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import type { Node } from '@tiptap/pm/model'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DragHandle } from './drag-handle.js'

describe('nested drag handle target', () => {
  let editor: Editor
  let handle: HTMLElement
  let target: Node | null

  beforeEach(() => {
    handle = document.createElement('div')
    target = null

    editor = new Editor({
      element: document.body,
      extensions: [
        Document,
        Paragraph,
        Text,
        BulletList,
        ListItem,
        DragHandle.configure({
          render: () => handle,
          nested: { edgeDetection: 'none' },
          onNodeChange: ({ node }) => {
            target = node
          },
        }),
      ],
      content: '<ul><li><p>Alpha</p></li><li><p>Bravo</p></li><li><p>Charlie</p></li></ul>',
    })

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 320, 40),
    )
  })

  afterEach(() => {
    editor.destroy()
    vi.restoreAllMocks()
  })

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

    vi.spyOn(editor.view, 'posAtCoords').mockReturnValue({ pos: inside + 2, inside })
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

  it('shows the handle on the same item again after a drag ends', async () => {
    await hoverItem('Bravo')
    handle.dispatchEvent(new DragEvent('dragend'))
    expect(handle.style.visibility).toBe('hidden')

    await hoverItem('Bravo')

    expect(handle.style.visibility).toBe('')
    expect(target?.textContent).toBe('Bravo')
  })
})
