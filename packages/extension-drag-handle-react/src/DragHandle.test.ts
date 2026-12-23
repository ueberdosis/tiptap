import { act, render } from '@testing-library/react'
import React from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DragHandle } from './DragHandle.js'

const { dragHandlePluginMock, unbindMock } = vi.hoisted(() => ({
  dragHandlePluginMock: vi.fn(() => ({
    plugin: { spec: { key: 'dragHandle' } },
    unbind: unbindMock,
  })),
  unbindMock: vi.fn(),
}))

vi.mock('@tiptap/extension-drag-handle', () => ({
  DragHandlePlugin: dragHandlePluginMock,
  dragHandlePluginDefaultKey: 'dragHandle',
  defaultComputePositionConfig: {},
  normalizeNestedOptions: (value: unknown) => value,
}))

function createEditor() {
  return {
    isDestroyed: false,
    registerPlugin: vi.fn(),
    unregisterPlugin: vi.fn(),
  }
}

describe('DragHandle', () => {
  beforeEach(() => {
    dragHandlePluginMock.mockClear()
    unbindMock.mockClear()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('survives the React 19 strict-mode double mount with a stable portal element', () => {
    const editor = createEditor()

    let result: ReturnType<typeof render> | undefined
    const renderInStrictMode = () => {
      result = render(
        React.createElement(
          React.StrictMode,
          null,
          React.createElement(DragHandle, {
            editor: editor as never,
            children: React.createElement('button', { type: 'button' }, 'Drag'),
          } as never),
        ),
      )
    }

    expect(renderInStrictMode).not.toThrow()

    // StrictMode mounts, tears down, then remounts the effect in development.
    // Every setup pass must reuse the same element instance created via useRef.
    expect(dragHandlePluginMock.mock.calls.length).toBeGreaterThan(1)
    const elements = dragHandlePluginMock.mock.calls.map(([options]) => options.element)
    const [firstElement] = elements

    expect(firstElement).toBeInstanceOf(HTMLDivElement)
    expect(elements.every(element => element === firstElement)).toBe(true)
    expect(unbindMock).toHaveBeenCalled()
    expect(firstElement.textContent).toContain('Drag')

    result?.unmount()

    expect(editor.unregisterPlugin).toHaveBeenCalledWith('dragHandle')
    expect(unbindMock).toHaveBeenCalled()
  })

  it('updates className without re-registering the plugin', () => {
    const editor = createEditor()

    const { rerender } = render(
      React.createElement(DragHandle, {
        editor: editor as never,
        className: 'drag-handle',
        children: React.createElement('span', null, 'Handle'),
      } as never),
    )

    const registerCount = editor.registerPlugin.mock.calls.length
    const unregisterCount = editor.unregisterPlugin.mock.calls.length
    const element = dragHandlePluginMock.mock.calls[0][0].element

    expect(element.className).toBe('drag-handle')

    rerender(
      React.createElement(DragHandle, {
        editor: editor as never,
        className: 'drag-handle-updated',
        children: React.createElement('span', null, 'Handle'),
      } as never),
    )

    expect(element.className).toBe('drag-handle-updated')
    expect(editor.registerPlugin.mock.calls.length).toBe(registerCount)
    expect(editor.unregisterPlugin.mock.calls.length).toBe(unregisterCount)
  })

  it('hydrates cleanly without recoverable errors when rendered before sibling content', async () => {
    const editor = createEditor()
    const recoverableErrors: unknown[] = []

    const tree = React.createElement(
      'div',
      null,
      React.createElement(DragHandle, {
        editor: editor as never,
        children: React.createElement('button', { type: 'button' }, 'Drag'),
      } as never),
      React.createElement('p', null, 'Editor content'),
    )

    const container = document.createElement('div')
    container.innerHTML = renderToString(tree)
    document.body.appendChild(container)

    let root: ReturnType<typeof hydrateRoot> | null = null
    await act(async () => {
      root = hydrateRoot(container, tree, {
        onRecoverableError: error => recoverableErrors.push(error),
      })
    })

    expect(recoverableErrors).toEqual([])
    const element = dragHandlePluginMock.mock.calls.at(-1)?.[0].element as HTMLDivElement
    expect(element.textContent).toContain('Drag')

    await act(async () => {
      root?.unmount()
    })
  })
})
