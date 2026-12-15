import { render } from '@testing-library/react'
import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { createContentComponent, EditorContent } from './EditorContent.js'
import type { ReactRenderer } from './ReactRenderer.js'

const createRenderer = (id: string) =>
  ({
    reactElement: React.createElement('span', null, id),
    element: document.createElement('div'),
  }) as ReactRenderer

describe('createContentComponent', () => {
  it('batches synchronous renderer change notifications', async () => {
    const contentComponent = createContentComponent()
    const subscriber = vi.fn()

    contentComponent.subscribe(subscriber)

    contentComponent.setRenderer('first', createRenderer('first'))
    contentComponent.setRenderer('second', createRenderer('second'))

    expect(Object.keys(contentComponent.getSnapshot())).toEqual(['first', 'second'])
    expect(subscriber).not.toHaveBeenCalled()

    await Promise.resolve()

    expect(subscriber).toHaveBeenCalledTimes(1)

    contentComponent.removeRenderer('first')
    contentComponent.removeRenderer('second')

    expect(Object.keys(contentComponent.getSnapshot())).toEqual([])

    await Promise.resolve()

    expect(subscriber).toHaveBeenCalledTimes(2)
  })

  it('keeps the position of a renderer that is set again', () => {
    const contentComponent = createContentComponent()

    contentComponent.setRenderer('first', createRenderer('first'))
    contentComponent.setRenderer('second', createRenderer('second'))

    const before = contentComponent.getSnapshot().first
    contentComponent.setRenderer('first', createRenderer('first'))
    const renderers = contentComponent.getSnapshot()

    expect(Object.keys(renderers)).toEqual(['first', 'second'])
    expect(renderers.first).not.toBe(before)
  })

  it('returns the same snapshot until a renderer changes', () => {
    const contentComponent = createContentComponent()

    contentComponent.setRenderer('first', createRenderer('first'))
    const snapshot = contentComponent.getSnapshot()

    expect(contentComponent.getSnapshot()).toBe(snapshot)
    expect(contentComponent.getServerSnapshot()).toBe(snapshot)

    contentComponent.setRenderer('second', createRenderer('second'))
    const nextSnapshot = contentComponent.getSnapshot()

    expect(nextSnapshot).not.toBe(snapshot)
    expect(contentComponent.getSnapshot()).toBe(nextSnapshot)
    expect(Object.keys(snapshot)).toEqual(['first'])
  })

  it('keeps the same snapshot when removing an unknown renderer', async () => {
    const contentComponent = createContentComponent()
    const subscriber = vi.fn()

    contentComponent.subscribe(subscriber)
    contentComponent.setRenderer('first', createRenderer('first'))
    await Promise.resolve()

    const snapshot = contentComponent.getSnapshot()
    contentComponent.removeRenderer('unknown')
    await Promise.resolve()

    expect(contentComponent.getSnapshot()).toBe(snapshot)
    expect(contentComponent.getServerSnapshot()).toBe(snapshot)
    expect(subscriber).toHaveBeenCalledTimes(1)
  })

  it('keeps the snapshot in sync over many additions and removals', () => {
    const contentComponent = createContentComponent()
    const ids = Array.from({ length: 1_000 }, (_, index) => `renderer-${index}`)

    ids.forEach(id => contentComponent.setRenderer(id, createRenderer(id)))
    expect(Object.keys(contentComponent.getSnapshot())).toEqual(ids)

    ids.slice(0, 500).forEach(id => contentComponent.removeRenderer(id))
    expect(Object.keys(contentComponent.getSnapshot())).toEqual(ids.slice(500))
  })
})

describe('EditorContent', () => {
  const mountedElements: HTMLElement[] = []

  afterEach(() => {
    mountedElements.forEach(element => element.remove())
    mountedElements.length = 0
  })

  /**
   * Renders an `EditorContent` for the given editor inside a fresh shadow root
   * attached to `document.body`, and returns the render result plus the shadow root.
   */
  function mountEditorContentInShadowRoot(editor: Editor) {
    const host = document.createElement('div')

    document.body.appendChild(host)
    mountedElements.push(host)

    const shadowRoot = host.attachShadow({ mode: 'open' })
    const container = document.createElement('div')

    shadowRoot.appendChild(container)

    const view = render(React.createElement(EditorContent, { editor }), { container })

    return { view, shadowRoot }
  }

  it('re-resolves the ProseMirror root when remounted into another shadow tree', () => {
    const editor = new Editor({
      extensions: [Document, Paragraph, Text],
      content: '<p>Hello World</p>',
    })

    try {
      const first = mountEditorContentInShadowRoot(editor)

      // Populate ProseMirror's lazy root cache, like any selection work would.
      expect(editor.view.root).toBe(first.shadowRoot)

      first.view.unmount()

      const second = mountEditorContentInShadowRoot(editor)

      expect(editor.view.dom.getRootNode()).toBe(second.shadowRoot)
      // A stale root breaks all selection handling: the cursor no longer
      // follows clicks because ProseMirror consults the discarded shadow root.
      expect(editor.view.root).toBe(second.shadowRoot)

      second.view.unmount()
    } finally {
      editor.destroy()
    }
  })
})
