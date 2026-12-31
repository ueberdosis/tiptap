import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import TextAlign from '@tiptap/extension-text-align'
import { UndoRedo } from '@tiptap/extensions'
import type { VueNodeViewRendererOptions } from '@tiptap/vue-3'
import {
  Editor,
  EditorContent,
  NodeViewContent,
  nodeViewProps,
  NodeViewWrapper,
  VueNodeViewRenderer,
} from '@tiptap/vue-3'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { App } from 'vue'
import { createApp, defineComponent, h, nextTick } from 'vue'

let app: App | undefined
let editor: Editor | undefined
let received: Record<string, any>[] = []

const ParagraphView = defineComponent({
  props: nodeViewProps,
  setup: props => () => {
    received.push(props.HTMLAttributes)

    return h(NodeViewWrapper, { 'data-align': props.HTMLAttributes.style ?? 'none' }, () =>
      h(NodeViewContent),
    )
  },
})

const mountEditor = async (options: Partial<VueNodeViewRendererOptions> = {}) => {
  editor = new Editor({
    extensions: [
      Document,
      Text,
      UndoRedo,
      TextAlign.configure({ types: ['paragraph'] }),
      Paragraph.extend({
        addNodeView: () => VueNodeViewRenderer(ParagraphView, options),
      }),
    ],
    content: '<p>Hello</p>',
  })
  const element = document.body.appendChild(document.createElement('div'))

  app = createApp({ render: () => h(EditorContent, { editor }) })
  app.mount(element)
  await nextTick()
}

const run = async (callback: () => void) => {
  callback()
  await nextTick()
}
const wrapper = () => editor!.view.dom.querySelector<HTMLElement>('[data-align]')!

describe('Vue node view HTMLAttributes prop', () => {
  afterEach(() => {
    app?.unmount()
    editor?.destroy()
    app = undefined
    editor = undefined
    received = []
    document.body.innerHTML = ''
  })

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

  it('does not resolve the attribute definitions again', async () => {
    await mountEditor()
    const addGlobalAttributes = vi.spyOn(
      editor!.extensionManager.extensions.find(({ name }) => name === 'textAlign')!.config,
      'addGlobalAttributes',
    )

    await run(() => editor!.commands.setTextAlign('center'))
    expect(wrapper().dataset.align).toBe('text-align: center')
    expect(addGlobalAttributes).not.toHaveBeenCalled()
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
