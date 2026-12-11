import { type AnyExtension, Extension, Mark, Node, NodeView, mergeAttributes } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Plugin } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createApp, defineComponent, h, nextTick } from 'vue'

import {
  Editor,
  EditorContent,
  MarkViewContent,
  markViewProps,
  NodeViewContent,
  NodeViewWrapper,
  nodeViewProps,
  VueMarkViewRenderer,
  VueNodeViewRenderer,
  VueWidgetRenderer,
} from '../../src/index.js'

// Only the esm-bundler builds read the feature flags at runtime, so swap every Vue runtime package to them
const vueRuntime = await vi.hoisted(async () => {
  Object.assign(globalThis, {
    __VUE_OPTIONS_API__: false,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  })

  const { createRequire } = await import('node:module')
  const requireFromVue = createRequire(createRequire(import.meta.url).resolve('vue/package.json'))

  return ['runtime-dom', 'runtime-core', 'reactivity'].map(name => {
    const dist = requireFromVue
      .resolve(`@vue/${name}/package.json`)
      .replace(/package\.json$/, 'dist/')
    return { cjs: `${dist}${name}.cjs.js`, esmBundler: `${dist}${name}.esm-bundler.js` }
  })
})

vi.mock('vue', () => import('vue/dist/vue.esm-bundler.js'))
vi.mock(vueRuntime[0].cjs, () => import(/* @vite-ignore */ vueRuntime[0].esmBundler))
vi.mock(vueRuntime[1].cjs, () => import(/* @vite-ignore */ vueRuntime[1].esmBundler))
vi.mock(vueRuntime[2].cjs, () => import(/* @vite-ignore */ vueRuntime[2].esmBundler))

// Compiled SFCs outside production keep `render` next to `setup`
const SetupWithRender = defineComponent({
  props: nodeViewProps,
  setup: () => ({}),
  render: () => h(NodeViewWrapper, { class: 'wrapper' }, () => h(NodeViewContent)),
})

const TemplateWithComponents = defineComponent({
  props: nodeViewProps,
  template: '<node-view-wrapper class="wrapper"><node-view-content /></node-view-wrapper>',
  components: { NodeViewWrapper, NodeViewContent },
})

function customBlock(component: ReturnType<typeof defineComponent>) {
  return Node.create({
    name: 'customBlock',
    group: 'block',
    content: 'inline*',
    draggable: true,
    parseHTML: () => [{ tag: 'custom-block' }],
    renderHTML: ({ HTMLAttributes }) => ['custom-block', mergeAttributes(HTMLAttributes), 0],
    addNodeView: () => VueNodeViewRenderer(component),
  })
}

const highlightFirstNode = Extension.create({
  name: 'highlightFirstNode',
  addProseMirrorPlugins: () => [
    new Plugin({
      props: {
        decorations: state => {
          const first = state.doc.firstChild
          if (!first) return null
          return DecorationSet.create(state.doc, [
            Decoration.node(0, first.nodeSize, {
              class: first.textContent === 'Hello' ? 'highlighted' : 'edited',
            }),
          ])
        },
      },
    }),
  ],
})

const dispose: (() => void)[] = []

afterEach(() => {
  dispose.splice(0).forEach(cleanup => cleanup())
  vi.restoreAllMocks()
})

async function mountEditor(extensions: AnyExtension[], content: string) {
  const editor = new Editor({ extensions: [Document, Paragraph, Text, ...extensions], content })
  const app = createApp({ render: () => h(EditorContent, { editor }) })
  const element = document.createElement('div')
  document.body.append(element)
  dispose.push(() => {
    app.unmount()
    editor.destroy()
    element.remove()
  })
  app.mount(element)
  await nextTick()
  await nextTick()
  return { editor, element }
}

describe('with the Vue Options API disabled', () => {
  it('ignores Options API hooks', () => {
    const mounted = vi.fn()
    const app = createApp({ mounted, render: () => h('div') })
    app.mount(document.createElement('div'))
    app.unmount()

    expect(mounted).not.toHaveBeenCalled()
  })

  it.each([
    ['a component with setup and render', SetupWithRender],
    ['a template component that registers its children', TemplateWithComponents],
  ])('renders a node view from %s', async (_name, component) => {
    const { element } = await mountEditor(
      [customBlock(component)],
      '<custom-block>Hello</custom-block>',
    )

    const wrapper = element.querySelector('.wrapper[data-node-view-wrapper]')
    const content = wrapper?.querySelector('[data-node-view-content]')
    expect(content?.textContent).toBe('Hello')
  })

  it('gives the node view wrapper the decoration classes and the drag handler', async () => {
    const onDragStart = vi.spyOn(NodeView.prototype, 'onDragStart').mockImplementation(() => {})
    const { editor, element } = await mountEditor(
      [customBlock(SetupWithRender), highlightFirstNode],
      '<custom-block>Hello</custom-block>',
    )

    const wrapper = element.querySelector('[data-node-view-wrapper]')!
    expect(wrapper.classList.contains('highlighted')).toBe(true)

    editor.commands.insertContentAt(1, 'Oh ')
    await nextTick()
    expect(wrapper.classList.contains('edited')).toBe(true)

    wrapper.dispatchEvent(new Event('dragstart'))
    expect(onDragStart).toHaveBeenCalled()
  })

  it('renders a mark view', async () => {
    const CustomMark = Mark.create({
      name: 'customMark',
      parseHTML: () => [{ tag: 'mark' }],
      renderHTML: ({ HTMLAttributes }) => ['mark', mergeAttributes(HTMLAttributes), 0],
      addMarkView: () =>
        VueMarkViewRenderer(
          defineComponent({
            props: markViewProps,
            setup: () => ({}),
            render: () => h('mark', { class: 'mark-view' }, h(MarkViewContent)),
          }),
        ),
    })
    const { element } = await mountEditor([CustomMark], '<p><mark>Hello</mark></p>')

    expect(element.querySelector('.mark-view')?.textContent).toBe('Hello')
  })

  it('keeps the props that only the node view and mark view components declare', async () => {
    const label = { type: String, default: 'Label' }
    const CustomMark = Mark.create({
      name: 'customMark',
      parseHTML: () => [{ tag: 'mark' }],
      renderHTML: ({ HTMLAttributes }) => ['mark', mergeAttributes(HTMLAttributes), 0],
      addMarkView: () =>
        VueMarkViewRenderer(
          defineComponent({
            props: { ...markViewProps, label },
            setup: props => () =>
              h('mark', { class: 'mark-view', 'data-label': props.label }, h(MarkViewContent)),
          }),
        ),
    })
    const BlockWithLabel = defineComponent({
      props: { ...nodeViewProps, label },
      setup: props => () =>
        h(NodeViewWrapper, { class: 'wrapper', 'data-label': props.label }, () =>
          h(NodeViewContent),
        ),
    })
    const { element } = await mountEditor(
      [customBlock(BlockWithLabel), CustomMark],
      '<custom-block>Hello</custom-block><p><mark>Hi</mark></p>',
    )

    expect(element.querySelector('.wrapper')?.getAttribute('data-label')).toBe('Label')
    expect(element.querySelector('.mark-view')?.getAttribute('data-label')).toBe('Label')
  })

  it('passes the declared props to a widget', async () => {
    const Widget = defineComponent({
      props: { label: { type: String, required: true } },
      setup: props => () => h('span', { class: 'widget' }, props.label),
    })
    const widgets = Extension.create({
      name: 'widgets',
      addDecorations: () => ({
        create: ({ editor }) => [
          VueWidgetRenderer(Widget, { editor, pos: 1, key: 'label', props: { label: 'Hi' } }),
        ],
      }),
    })
    const { element } = await mountEditor([widgets], '<p>Hello</p>')

    const widget = element.querySelector('.widget')
    expect(widget?.textContent).toBe('Hi')
    expect(widget?.hasAttribute('label')).toBe(false)
  })
})
