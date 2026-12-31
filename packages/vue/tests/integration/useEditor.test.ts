import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { ComponentInternalInstance, ShallowRef } from 'vue'
import { createApp, defineComponent, getCurrentInstance, h, nextTick, shallowRef } from 'vue'

import type { Editor } from '../../src/index.js'
import { EditorContent, useEditor } from '../../src/index.js'

describe('useEditor', () => {
  const mountedElements: HTMLElement[] = []

  afterEach(() => {
    mountedElements.forEach(element => {
      if (element.parentNode) {
        element.parentNode.removeChild(element)
      }
    })

    mountedElements.length = 0
  })

  const mountEditor = () => {
    let instance: ComponentInternalInstance | null = null
    let editor: ShallowRef<Editor | undefined> = shallowRef()

    const app = createApp(
      defineComponent({
        setup() {
          instance = getCurrentInstance()
          // oxlint-disable-next-line react-hooks/rules-of-hooks
          editor = useEditor({
            extensions: [Document, Paragraph, Text],
            content: '<p>initial</p>',
          })

          return () => h(EditorContent, { editor: editor.value })
        },
      }),
    )
    const target = document.createElement('div')

    document.body.appendChild(target)
    mountedElements.push(target)
    app.mount(target)

    // Nuxt can run the mounted hooks twice for the same component
    const mountAgain = () => instance?.m?.forEach(hook => hook())

    return { app, editor, mountAgain, target }
  }

  it('should not replace Vue-owned DOM on unmount', async () => {
    const replaceChildSpy = vi.spyOn(Node.prototype, 'replaceChild')

    try {
      const TestComponent = defineComponent({
        setup() {
          // oxlint-disable-next-line react-hooks/rules-of-hooks
          const editor = useEditor({
            extensions: [Document, Paragraph, Text],
            content: '<p>Hello World</p>',
          })

          return () => h(EditorContent, { editor: editor.value })
        },
      })

      const app = createApp(TestComponent)
      const target = document.createElement('div')

      document.body.appendChild(target)
      mountedElements.push(target)

      app.mount(target)
      await nextTick()
      await nextTick()

      expect(() => app.unmount()).not.toThrow()
      expect(replaceChildSpy).not.toHaveBeenCalled()
    } finally {
      replaceChildSpy.mockRestore()
    }
  })

  it('should keep the editor when mounted again', async () => {
    const { app, editor, mountAgain, target } = mountEditor()

    await nextTick()
    await nextTick()

    const firstEditor = editor.value

    firstEditor?.commands.setContent('<p>typed</p>')
    mountAgain()
    await nextTick()
    await nextTick()

    expect(editor.value).toBe(firstEditor)
    expect(target.querySelectorAll('.ProseMirror')).toHaveLength(1)
    expect(target.textContent).toBe('typed')

    app.unmount()
    expect(firstEditor?.isDestroyed).toBe(true)
  })

  it('should keep the editor when mounted again before it was attached', async () => {
    const { app, editor, mountAgain, target } = mountEditor()
    const firstEditor = editor.value

    // `EditorContent` attaches the editor in a later `nextTick` callback
    nextTick(mountAgain)
    await nextTick()
    await nextTick()

    expect(editor.value).toBe(firstEditor)
    expect(target.querySelectorAll('.ProseMirror')).toHaveLength(1)
    expect(target.textContent).toBe('initial')

    app.unmount()
  })
})
