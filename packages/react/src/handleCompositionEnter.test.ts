import type { AnyExtension } from '@tiptap/core'
import { Editor, Node } from '@tiptap/core'
import Bold from '@tiptap/extension-bold'
import CodeBlock from '@tiptap/extension-code-block'
import Document from '@tiptap/extension-document'
import HardBreak from '@tiptap/extension-hard-break'
import Heading from '@tiptap/extension-heading'
import { BulletList, ListItem } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { Plugin } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { createMobileEnterPlugin } from './createMobileEnterPlugin.js'
import { flushDOMChanges } from './flushDOMChanges.js'

type Change = (editor: Editor) => void

/** Other code that changes the editor at a given moment of the Enter. */
type Moment = 'beforeHandler' | 'afterHandler' | 'afterUpdate' | 'afterEnd'

interface EnterOptions extends Partial<Record<Moment, Change>> {
  /** The word that the keyboard puts in place of the composed one. */
  correction?: string
  /** Sends `compositionupdate` before `beforeinput`, like current Chrome. */
  updatesFirst?: boolean
  /** Leaves out `compositionend`, like keyboards that keep composing after Enter. */
  keepsComposing?: boolean
}

const MOMENTS: Moment[] = ['beforeHandler', 'afterHandler', 'afterUpdate', 'afterEnd']

const CONTENT = '[data-node-view-content-react]'

const addReactNodeView = () => () => {
  const dom = document.createElement('div')
  const contentDOM = document.createElement('div')

  dom.dataset.nodeViewContent = ''
  contentDOM.dataset.nodeViewContentReact = ''
  dom.append(contentDOM)

  return {
    dom,
    contentDOM,
    ignoreMutation: (mutation: { target: globalThis.Node }) =>
      !contentDOM.contains(mutation.target),
  }
}

const ReactParagraph = Paragraph.extend({ addNodeView: addReactNodeView })

const ReactHeading = Heading.extend({ addNodeView: addReactNodeView })

const ReactCallout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'paragraph+',
  parseHTML: () => [{ tag: 'section' }],
  renderHTML: () => ['section', 0],
  addNodeView: addReactNodeView,
})

const bold = (from: number, to: number) => (editor: Editor) =>
  editor.view.dispatch(editor.state.tr.addMark(from, to, editor.schema.marks.bold.create()))

const insert = (position: number, text: string) => (editor: Editor) =>
  editor.view.dispatch(editor.state.tr.insertText(text, position))

const insertAfterCaret = (text: string) => (editor: Editor) => {
  const caret = editor.state.selection.from

  insert(caret, text)(editor)
  editor.commands.setTextSelection(caret)
}

const remove = (from: number, to: number) => (editor: Editor) =>
  editor.view.dispatch(editor.state.tr.delete(from, to))

const replace = (from: number, to: number, text: string) => (editor: Editor) =>
  editor.view.dispatch(editor.state.tr.insertText(text, from, to))

const nextTask = () => new Promise(resolve => setTimeout(resolve))

describe('Android Enter inside a composition', () => {
  let editor: Editor
  let nativeChanges = 0

  function createEditor(
    content: string,
    position: number,
    paragraph = ReactParagraph,
    extensions: AnyExtension[] = [],
  ) {
    vi.stubGlobal('navigator', { platform: 'Linux armv8l', userAgent: 'Android 14' })
    nativeChanges = 0
    editor = new Editor({
      extensions: [Document, paragraph, Text, Bold, HardBreak, UndoRedo, ...extensions],
      content,
    })
    editor.registerPlugin(createMobileEnterPlugin(editor))
    document.body.append(editor.view.dom)
    editor.commands.setTextSelection(position)
    editor.view.focus()
  }

  function dispatchComposition(type: string, data: string, dom: HTMLElement = editor.view.dom) {
    const event = new CompositionEvent(type)

    // happy-dom ignores `data` in the constructor
    Object.defineProperty(event, 'data', { value: data })
    dom.dispatchEvent(event)
  }

  function dispatchBeforeInput(data: string, word: string) {
    const event = new InputEvent('beforeinput', { inputType: 'insertCompositionText', data })
    const caret = editor.state.selection.from
    const start = editor.view.domAtPos(caret - word.length, 1)
    const end = editor.view.domAtPos(caret, -1)
    const range = {
      startContainer: start.node,
      startOffset: start.offset,
      endContainer: end.node,
      endOffset: end.offset,
    }

    Object.defineProperty(event, 'getTargetRanges', { value: () => [range] })
    editor.view.dom.dispatchEvent(event)
  }

  // Chrome moves the original nodes after the caret to a copy and can lose the formatting before it
  function splitNatively({ anchorNode, anchorOffset }: Selection, word: string, text: string) {
    const element = anchorNode instanceof Element ? anchorNode : anchorNode?.parentElement
    const original = element?.closest<HTMLElement>(CONTENT)

    if (!anchorNode || !original) {
      return
    }

    const copy = original.cloneNode(false) as HTMLElement
    const beforeCaret = document.createRange()

    beforeCaret.setStart(original, 0)
    beforeCaret.setEnd(anchorNode, anchorOffset)

    const head = beforeCaret.extractContents().textContent ?? ''

    copy.append(...original.childNodes)
    original.replaceChildren(
      `${head.endsWith(word) ? head.slice(0, head.length - word.length) : head}${text}`,
    )
    original.after(copy)
  }

  // Chrome changes nothing while there is no DOM selection
  function changeNatively(dom: HTMLElement, word: string, text: string) {
    const selection = getSelection()

    if (!selection?.rangeCount) {
      return
    }

    nativeChanges += 1
    splitNatively(selection, word, text)
    dom.dispatchEvent(new InputEvent('input', { inputType: 'insertCompositionText', data: text }))
    flushDOMChanges(editor.view)
  }

  function startComposition(word: string) {
    dispatchComposition('compositionstart', '')
    dispatchComposition('compositionupdate', word)
  }

  /** Sends the events that Chrome and Gboard produce for one Enter. */
  async function pressEnter(word: string, options: EnterOptions = {}) {
    const { correction = word } = options
    const { dom } = editor.view
    const data = `${correction}\n`
    const update = () => dispatchComposition('compositionupdate', data, dom)

    startComposition(word)

    if (options.updatesFirst) {
      update()
    }

    dom.addEventListener('beforeinput', () => options.beforeHandler?.(editor), {
      capture: true,
      once: true,
    })
    dispatchBeforeInput(data, word)
    options.afterHandler?.(editor)

    if (!options.updatesFirst) {
      update()
    }

    options.afterUpdate?.(editor)
    changeNatively(dom, word, correction)

    if (!options.keepsComposing) {
      dispatchComposition('compositionend', data, dom)
      options.afterEnd?.(editor)
    }

    await Promise.resolve()
  }

  function expectCaret(position: number) {
    const { focusNode, focusOffset } = getSelection() as Selection

    expect(editor.state.selection.from).toBe(position)
    expect(focusNode && editor.view.posAtDOM(focusNode, focusOffset)).toBe(position)
  }

  function expectEditor(html: string, caret?: number) {
    const { dom } = editor.view

    expect(editor.getHTML()).toBe(html)
    expect(dom.textContent).toBe(editor.state.doc.textContent)
    editor.state.doc.descendants((node, position) => {
      if (node.isTextblock) {
        expect(editor.view.nodeDOM(position)?.textContent).toBe(node.textContent)
      }
    })
    expect(nativeChanges).toBe(0)

    if (caret !== undefined) {
      expectCaret(caret)
    }
  }

  afterEach(() => {
    editor?.destroy()
    document.body.replaceChildren()
    vi.unstubAllGlobals()
  })

  describe('without other changes', () => {
    it('splits after the composed word and keeps the text after the caret', async () => {
      createEditor('<p>Second line of text here</p>', 12)
      await pressEnter('line')

      expectEditor('<p>Second line</p><p> of text here</p>', 14)
    })

    it('splits when the browser updates the composition before the input', async () => {
      createEditor('<p>Second taht of text here</p>', 12)
      await pressEnter('taht', { correction: 'that', updatesFirst: true })

      expectEditor('<p>Second that</p><p> of text here</p>', 14)
    })

    it('splits at the end of a paragraph', async () => {
      createEditor('<p>Hello</p>', 6)
      await pressEnter('Hello')

      expectEditor('<p>Hello</p><p></p>', 8)
    })

    it('splits at the start of a paragraph', async () => {
      createEditor('<p>Hello</p>', 1)
      await pressEnter('')

      expectEditor('<p></p><p>Hello</p>', 3)
    })

    it('adds one plain paragraph after a React heading', async () => {
      createEditor('<h1>Title</h1>', 6, Paragraph, [ReactHeading])
      await pressEnter('Title')
      await nextTask()

      expectEditor('<h1>Title</h1><p></p>', 8)
    })

    it('splits a plain paragraph inside a React node view', async () => {
      createEditor('<section><p>Hello rest</p></section>', 7, Paragraph, [ReactCallout])
      await pressEnter('Hello')

      expectEditor('<section><p>Hello</p><p> rest</p></section>', 9)
    })

    it('splits a list item', async () => {
      createEditor('<ul><li><p>Second line of text</p></li></ul>', 14, ReactParagraph, [
        BulletList,
        ListItem,
      ])
      await pressEnter('line')

      expectEditor('<ul><li><p>Second line</p></li><li><p> of text</p></li></ul>', 18)
    })

    it('keeps the formatting around the caret', async () => {
      createEditor('<p>Second <strong>li</strong>ne <strong>of</strong> text</p>', 12)
      await pressEnter('line')

      expectEditor('<p>Second <strong>li</strong>ne</p><p> <strong>of</strong> text</p>', 14)
    })

    it('splits once for each Enter', async () => {
      createEditor('<p>Second line of text</p>', 12)
      await pressEnter('line')
      await pressEnter('')
      await nextTask()

      expectEditor('<p>Second line</p><p></p><p> of text</p>', 16)
    })

    it('splits once when the keyboard ends the composition late', async () => {
      createEditor('<p>Second line of text</p>', 12)
      await pressEnter('line', { keepsComposing: true })

      expect(editor.getHTML()).toBe('<p>Second line of text</p>')

      await nextTask()

      expectEditor('<p>Second line</p><p> of text</p>', 14)

      dispatchComposition('compositionend', 'line\n')
      await nextTask()

      expectEditor('<p>Second line</p><p> of text</p>', 14)
    })

    it('runs the input rules that end with Enter', async () => {
      createEditor('<p>```js</p>', 6, ReactParagraph, [CodeBlock])
      await pressEnter('js')

      expectEditor('<pre><code class="language-js"></code></pre>', 1)
    })

    it('lets an Enter handler move the focus', async () => {
      const input = document.createElement('input')

      createEditor('<p>Hello rest</p>', 6)
      document.body.append(input)
      editor.registerPlugin(
        new Plugin({
          props: {
            handleKeyDown: () => {
              input.focus()
              return true
            },
          },
        }),
        (plugin, plugins) => [plugin, ...plugins],
      )
      await pressEnter('Hello')

      expectEditor('<p>Hello rest</p>')
      expect(document.activeElement).toBe(input)
    })

    it('shows the selection again when no handler takes the Enter', async () => {
      createEditor('<p>Hello</p>', 1, ReactParagraph.extend({ content: 'inline+' }))
      await pressEnter('')

      expectEditor('<p>Hello</p>', 1)
    })

    it('undoes and redoes the split in one step', async () => {
      createEditor('<p>Second line of text here</p>', 12)
      await pressEnter('line')
      editor.commands.undo()

      expectEditor('<p>Second line of text here</p>', 12)

      editor.commands.redo()

      expectEditor('<p>Second line</p><p> of text here</p>')
    })

    it('accepts the next composed letter', async () => {
      createEditor('<p>Second line of text</p>', 12)
      await pressEnter('line')
      startComposition('w')
      dispatchBeforeInput('w', '')

      const text = editor.view.dom.querySelectorAll(CONTENT)[1].firstChild as globalThis.Text

      text.data = `w${text.data}`
      flushDOMChanges(editor.view)

      expectEditor('<p>Second line</p><p>w of text</p>')
    })
  })

  describe('when the keyboard corrects the word', () => {
    it.each([
      ['with text after the caret', '<p>Second taht of text</p>', 12, 'taht', 'that', 14],
      ['with a longer word', '<p>I can rest</p>', 6, 'can', "can't", 10],
      ['at the end of a paragraph', '<p>I taht</p>', 7, 'taht', 'that', 9],
      ['with a longer word at the end', '<p>I can</p>', 6, 'can', "can't", 10],
    ])('writes the correction %s', async (_label, content, position, word, correction, caret) => {
      const [before, after] = content.split(word)

      createEditor(content, position)
      await pressEnter(word, { correction })

      expectEditor(`${before}${correction}</p><p>${after}`, caret)
    })

    it('undoes the correction and the split in one step', async () => {
      createEditor('<p>I can rest</p>', 6)
      await pressEnter('can', { correction: "can't" })
      editor.commands.undo()

      expectEditor('<p>I can rest</p>')
    })

    it.each([
      ['deletes', remove(3, 4), '<p>I an</p><p> rest</p>'],
      ['rewrites', replace(3, 6, 'may'), '<p>I may</p><p> rest</p>'],
    ])('skips the correction when another change %s the word', async (_label, change, expected) => {
      createEditor('<p>I can rest</p>', 6)
      await pressEnter('can', { correction: "can't", beforeHandler: change })

      expectEditor(expected)
    })
  })

  describe.each(MOMENTS)('when other code changes the document (%s)', moment => {
    it.each([
      ['inserts text after the caret', insert(8, 'X'), '<p>Hello</p><p> rXest</p>'],
      ['adds text at the caret', insertAfterCaret('X'), '<p>Hello</p><p>X rest</p>'],
      ['deletes text after the caret', remove(7, 9), '<p>Hello</p><p> st</p>'],
      ['deletes all text after the caret', remove(6, 11), '<p>Hello</p><p></p>'],
      ['formats text after the caret', bold(6, 11), '<p>Hello</p><p><strong> rest</strong></p>'],
      ['formats the composed word', bold(1, 6), '<p><strong>Hello</strong></p><p> rest</p>'],
      ['rewrites the composed word', replace(1, 6, 'Hi'), '<p>Hi</p><p> rest</p>'],
      ['adds text to the composed word', insert(6, 'X'), '<p>HelloX</p><p> rest</p>'],
    ])('keeps a change that %s', async (_label, change, expected) => {
      createEditor('<p>Hello rest</p>', 6)
      await pressEnter('Hello', { [moment]: change })

      expectEditor(expected, editor.state.doc.child(0).nodeSize + 1)
    })

    it('keeps text that another change adds after the caret at the end of a paragraph', async () => {
      createEditor('<p>Hello</p>', 6)
      await pressEnter('Hello', { [moment]: insertAfterCaret(' rest') })

      expectEditor('<p>Hello</p><p> rest</p>', 8)
    })

    it.each([
      ['<p><strong>ab</strong>c x abc</p>', '<p><strong>abc</strong></p><p> x abc</p>'],
      [
        '<p><strong>a</strong>bc x abc</p>',
        '<p><strong>a</strong>b<strong>c</strong></p><p> x abc</p>',
      ],
    ])(
      'keeps bold that another change adds to the last letter of %s',
      async (content, expected) => {
        createEditor(content, 4)
        await pressEnter('abc', { [moment]: bold(3, 4) })

        expectEditor(expected, 6)
      },
    )

    it('keeps the formatting of a word when another change formats its first and last letter', async () => {
      createEditor('<p>a<strong>b</strong>c rest</p>', 4)
      await pressEnter('abc', {
        [moment]: (current: Editor) => {
          bold(1, 2)(current)
          bold(3, 4)(current)
        },
      })

      expectEditor('<p><strong>abc</strong></p><p> rest</p>', 6)
    })

    it('keeps formatting that another change removes inside the composed word', async () => {
      createEditor('<p><strong>abc</strong> x abc</p>', 4)
      await pressEnter('abc', {
        [moment]: ({ view, state, schema }: Editor) =>
          view.dispatch(state.tr.removeMark(2, 3, schema.marks.bold)),
      })

      expectEditor('<p><strong>a</strong>b<strong>c</strong></p><p> x abc</p>', 6)
    })

    it('keeps the text after the caret when another paragraph changes', async () => {
      createEditor('<p>Other</p><p>Second line of text here</p>', 19)
      await pressEnter('line', { [moment]: insert(6, '!') })

      expectEditor('<p>Other!</p><p>Second line</p><p> of text here</p>', 22)
    })

    it('splits at the caret when another change moves it', async () => {
      createEditor('<p>Hello rest</p>', 6)
      await pressEnter('Hello', {
        [moment]: (current: Editor) => current.commands.setTextSelection(3),
      })

      expectEditor('<p>He</p><p>llo rest</p>', 5)
    })
  })

  describe('when other code updates the editor', () => {
    it.each<[string, Moment, Change]>([
      [
        'a transaction without changes',
        'afterUpdate',
        ({ view, state }) => view.dispatch(state.tr),
      ],
      [
        'a new plugin that redraws the content',
        'afterUpdate',
        current =>
          current.registerPlugin(
            new Plugin({
              props: {
                decorations: ({ doc }) =>
                  DecorationSet.create(doc, [Decoration.inline(1, 3, { class: 'marked' })]),
              },
            }),
          ),
      ],
      ['focus', 'afterHandler', current => current.view.focus()],
    ])('keeps the browser from splitting after %s', async (_label, moment, update) => {
      createEditor('<p>Hello rest</p>', 6)
      await pressEnter('Hello', { [moment]: update })
      await nextTask()

      expectEditor('<p>Hello</p><p> rest</p>', 8)
    })

    it('does not split an editor that becomes read-only', async () => {
      createEditor('<p>Hello rest</p>', 6)
      await pressEnter('Hello', { afterHandler: current => current.setEditable(false) })
      await nextTask()

      expectEditor('<p>Hello rest</p>')
    })

    it.each<[string, Moment, Change]>([
      ['destroyed before the composition ends', 'afterHandler', current => current.destroy()],
      ['destroyed after the composition ends', 'afterEnd', current => current.destroy()],
      ['unmounted before the composition ends', 'afterHandler', current => current.unmount()],
      ['unmounted after the composition ends', 'afterEnd', current => current.unmount()],
    ])('does not touch an editor that is %s', async (_label, moment, change) => {
      createEditor('<p>Hello rest</p>', 6)
      const onKeyDown = vi.fn()

      editor.registerPlugin(new Plugin({ props: { handleKeyDown: onKeyDown } }))
      await pressEnter('Hello', { [moment]: change })
      await nextTask()

      expect(onKeyDown).not.toHaveBeenCalled()
    })
  })

  describe('when it does not handle the input', () => {
    it('accepts a composition that does not end with Enter', async () => {
      createEditor('<p>Second line of text here</p>', 12)
      startComposition('line')
      dispatchBeforeInput('lines', 'line')

      const text = editor.view.dom.querySelectorAll(CONTENT)[0].firstChild as globalThis.Text

      text.data = 'Second lines of text here'
      flushDOMChanges(editor.view)
      dispatchComposition('compositionend', 'lines')
      await nextTask()

      expectEditor('<p>Second lines of text here</p>')
    })

    it.each<[string, typeof Paragraph, Change]>([
      ['paragraphs without a React node view', Paragraph, () => {}],
      [
        'desktop input',
        ReactParagraph,
        () => vi.stubGlobal('navigator', { platform: 'Linux x86_64', userAgent: 'Linux' }),
      ],
      ['a read-only editor', ReactParagraph, current => current.setEditable(false)],
    ])('leaves %s to the browser', async (_label, paragraph, prepare) => {
      createEditor('<p>Hello</p>', 6, paragraph)
      prepare(editor)
      startComposition('Hello')
      dispatchBeforeInput('Hello\n', 'Hello')

      expect(getSelection()?.rangeCount).toBe(1)

      dispatchComposition('compositionend', 'Hello\n')
      await nextTask()

      expectEditor('<p>Hello</p>')
    })
  })
})
