import { act, cleanup, render } from '@testing-library/react'
import type { Editor } from '@tiptap/core'
import { Node } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import React, { useEffect } from 'react'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { EditorContent } from '../../src/EditorContent.js'
import { EditorView } from '../../src/EditorView.js'
import { NodeViewWrapper } from '../../src/NodeViewWrapper.js'
import { ReactNodeViewRenderer } from '../../src/ReactNodeViewRenderer.js'
import { useEditor } from '../../src/useEditor.js'

afterEach(cleanup)

describe('EditorContent lifecycle', () => {
  it.each([
    { strict: false, mountCount: 1, nodeMountCount: 3 },
    { strict: true, mountCount: 1, nodeMountCount: 6 },
  ])(
    'mounts each NodeView cleanly per mount with StrictMode=$strict',
    async ({ strict, mountCount, nodeMountCount }) => {
      const state: { editor: Editor | null } = { editor: null }
      const nodeMounted = vi.fn()
      const nodeUnmounted = vi.fn()

      const LifecycleNodeComponent = () => {
        useEffect(() => {
          nodeMounted()
          return () => {
            nodeUnmounted()
          }
        }, [])

        return React.createElement(NodeViewWrapper, null, 'Node')
      }

      const testNode = Node.create({
        name: 'lifecycleNode',
        group: 'block',
        atom: true,
        parseHTML: () => [{ tag: 'lifecycle-node' }],
        renderHTML: () => ['lifecycle-node'],
        addNodeView: () => ReactNodeViewRenderer(LifecycleNodeComponent),
      })
      const extensions = [StarterKit, testNode]
      const mounts = vi.fn()
      const unmounts = vi.fn()
      const App = ({ visible }: { visible: boolean }) => {
        const editor = useEditor({
          extensions,
          content: '<lifecycle-node></lifecycle-node>'.repeat(3),
          onMount: mounts,
          onUnmount: unmounts,
        })
        state.editor = editor
        return visible
          ? React.createElement(EditorView, { editor }, React.createElement(EditorContent))
          : null
      }
      const content = (visible: boolean) => {
        const app = React.createElement(App, { visible })
        return strict ? React.createElement(React.StrictMode, null, app) : app
      }
      const result = render(content(true))
      await act(async () => {})
      const editor = state.editor

      if (!editor) {
        throw new Error('Editor was not created')
      }

      expect(nodeMounted).toHaveBeenCalledTimes(nodeMountCount)
      expect(result.container.textContent).toBe('NodeNodeNode')
      expect(editor.isMounted).toBe(true)
      expect(mounts).toHaveBeenCalledTimes(mountCount)
      result.rerender(content(false))
      expect(editor.isDestroyed).toBe(false)
      expect(editor.isMounted).toBe(false)
      expect(nodeUnmounted).toHaveBeenCalledTimes(nodeMountCount)
      expect(unmounts).toHaveBeenCalledTimes(mountCount)
      result.rerender(content(true))
      await act(async () => {})
      expect(nodeMounted).toHaveBeenCalledTimes(nodeMountCount * 2)
      expect(result.container.textContent).toBe('NodeNodeNode')
      expect(mounts).toHaveBeenCalledTimes(mountCount * 2)
    },
  )
})
