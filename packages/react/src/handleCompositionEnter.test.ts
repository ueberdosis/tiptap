import { Editor } from '@tiptap/core'
import Bold from '@tiptap/extension-bold'
import Document from '@tiptap/extension-document'
import HardBreak from '@tiptap/extension-hard-break'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { Plugin } from '@tiptap/pm/state'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { createMobileEnterPlugin } from './createMobileEnterPlugin.js'
import { flushDOMChanges } from './flushDOMChanges.js'

const ReactParagraph = Paragraph.extend({
  addNodeView() {
    return () => {
      const dom = document.createElement('p')
      const contentDOM = document.createElement('div')

      dom.dataset.nodeViewContent = ''
      contentDOM.dataset.nodeViewContentReact = ''
      dom.append(contentDOM)

      return {
        dom,
        contentDOM,
        ignoreMutation: mutation => !contentDOM.contains(mutation.target),
      }
    }
  },
})

describe('Android Enter inside a composition', () => {
  let editor: Editor

  function createEditor(content: string, position: number, paragraph = ReactParagraph) {
    vi.stubGlobal('navigator', { platform: 'Linux armv8l', userAgent: 'Android 14' })
    editor = new Editor({
      extensions: [Document, paragraph, Text, Bold, HardBreak, UndoRedo],
      content,
    })
    editor.registerPlugin(createMobileEnterPlugin(editor))
    document.body.append(editor.view.dom)
    editor.commands.setTextSelection(position)
    editor.view.focus()
  }

  function contentDOM(index = 0) {
    return editor.view.dom.querySelectorAll<HTMLElement>('[data-node-view-content-react]')[index]
  }

  function composeEnter(word: string) {
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionstart'))
    editor.view.dom.dispatchEvent(
      new InputEvent('beforeinput', { inputType: 'insertCompositionText', data: `${word}\n` }),
    )
  }

  // Chrome moves the text after the caret into a copy of the content element
  function splitNatively(offset: number, index = 0, head?: string) {
    const original = contentDOM(index)
    const copy = original.cloneNode(false) as HTMLElement
    const text = original.firstChild as Text

    copy.textContent = text.data.slice(offset)
    text.data = head ?? text.data.slice(0, offset)
    original.after(copy)
  }

  // Chrome moves the text after the caret and leaves `headHTML` in the content element
  function splitWithHead(headHTML: string, tail: string) {
    const original = contentDOM()
    const copy = original.cloneNode(false) as HTMLElement

    copy.textContent = tail
    original.innerHTML = headHTML
    original.after(copy)
  }

  async function endComposition(data: string) {
    const event = new CompositionEvent('compositionend')

    // happy-dom ignores `data` in the constructor
    Object.defineProperty(event, 'data', { value: data })
    editor.view.dom.dispatchEvent(event)
    await Promise.resolve()
  }

  afterEach(() => {
    editor?.destroy()
    document.body.replaceChildren()
    vi.unstubAllGlobals()
  })

  it('splits after the composed word and keeps the text after the caret', async () => {
    createEditor('<p>Second line of text here</p>', 12)
    composeEnter('line')
    splitNatively(11)

    await endComposition('line\n')

    expect(editor.getHTML()).toBe('<p>Second line</p><p> of text here</p>')
    expect(editor.state.selection.from).toBe(14)
    expect(editor.view.dom.querySelectorAll('[data-node-view-content-react]')).toHaveLength(2)
  })

  it('splits at the end of a paragraph', async () => {
    createEditor('<p>Hello</p>', 6)
    composeEnter('Hello')

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hello</p><p></p>')
    expect(editor.state.selection.from).toBe(8)
  })

  it('undoes the split in one step', async () => {
    createEditor('<p>Second line of text here</p>', 12)
    composeEnter('line')
    splitNatively(11)
    await endComposition('line\n')

    expect(editor.getHTML()).toBe('<p>Second line</p><p> of text here</p>')

    editor.commands.undo()

    expect(editor.getHTML()).toBe('<p>Second line of text here</p>')

    editor.commands.redo()

    expect(editor.getHTML()).toBe('<p>Second line</p><p> of text here</p>')
  })

  it('keeps the text after the caret when another paragraph changes during the composition', async () => {
    createEditor('<p>Other</p><p>Second line of text here</p>', 19)
    composeEnter('line')
    splitNatively(11, 1)
    flushDOMChanges(editor.view)
    editor.commands.insertContentAt(6, '!')

    await endComposition('line\n')

    expect(editor.getHTML()).toBe('<p>Other!</p><p>Second line</p><p> of text here</p>')
    expect(editor.state.selection.from).toBe(22)
    expect(editor.view.dom.querySelectorAll('[data-node-view-content-react]')).toHaveLength(3)
  })

  it('keeps the text after the caret when the keyboard also corrects the word', async () => {
    createEditor('<p>Second taht of text here</p>', 12)
    composeEnter('taht')
    splitNatively(11, 0, 'Second that')

    await endComposition('that\n')

    expect(editor.getHTML()).toBe('<p>Second that</p><p> of text here</p>')
    expect(editor.state.selection.from).toBe(14)
  })

  it('keeps the text after the caret when the keyboard makes the word longer', async () => {
    createEditor('<p>I can rest</p>', 6)
    composeEnter('can')
    splitNatively(5, 0, "I can't")

    await endComposition("can't\n")

    expect(editor.getHTML()).toBe("<p>I can't</p><p> rest</p>")
    expect(editor.state.selection.from).toBe(10)
  })

  it('undoes the split after a corrected word in one step', async () => {
    createEditor('<p>I can rest</p>', 6)
    composeEnter('can')
    splitNatively(5, 0, "I can't")
    await endComposition("can't\n")

    expect(editor.getHTML()).toBe("<p>I can't</p><p> rest</p>")

    editor.commands.undo()

    expect(editor.getHTML()).toBe('<p>I can rest</p>')
  })

  it('keeps the formatting of the composed word when the native split ends with the same letter', async () => {
    createEditor('<p>Second lineabc<strong>de</strong> of text here</p>', 17)
    composeEnter('de')
    splitWithHead('Second lineabc<strong>d</strong>e', ' of text here')

    await endComposition('de\n')

    expect(editor.getHTML()).toBe('<p>Second lineabc<strong>de</strong></p><p> of text here</p>')
  })

  it('keeps the formatting of the composed word when a plugin reacts to the composition', async () => {
    createEditor('<p>Second lineabc<strong>de</strong> of text here</p>', 17)
    editor.registerPlugin(
      new Plugin({
        appendTransaction: (transactions, _oldState, state) => {
          const composed = transactions.some(
            transaction => transaction.docChanged && transaction.getMeta('composition'),
          )

          return composed ? state.tr.removeMark(15, 16, state.schema.marks.bold) : null
        },
      }),
    )
    composeEnter('de')
    splitWithHead('Second lineabc<strong>d</strong>e', ' of text here')

    await endComposition('de\n')

    expect(editor.getHTML()).toBe('<p>Second lineabc<strong>de</strong></p><p> of text here</p>')
  })

  it('keeps the formatting of the composed word when another paragraph changes', async () => {
    createEditor('<p>Other</p><p>Second lineabc<strong>de</strong> of text here</p>', 24)
    composeEnter('de')
    const original = contentDOM(1)
    const copy = original.cloneNode(false) as HTMLElement

    copy.textContent = ' of text here'
    original.innerHTML = 'Second lineabc<strong>d</strong>e'
    original.after(copy)
    flushDOMChanges(editor.view)
    editor.commands.insertContentAt(6, '!')

    await endComposition('de\n')

    expect(editor.getHTML()).toBe(
      '<p>Other!</p><p>Second lineabc<strong>de</strong></p><p> of text here</p>',
    )
  })

  it('keeps the formatting of the composed word when another change formats an earlier word', async () => {
    createEditor('<p>Second lineabc<strong>de</strong> of text here</p>', 17)
    composeEnter('de')
    splitWithHead('Second lineabc<strong>d</strong>e', ' of text here')
    flushDOMChanges(editor.view)
    editor.view.dispatch(editor.state.tr.addMark(1, 7, editor.schema.marks.bold.create()))

    await endComposition('de\n')

    expect(editor.getHTML()).toBe(
      '<p><strong>Second</strong> lineabc<strong>de</strong></p><p> of text here</p>',
    )
  })

  it.each([
    [
      'adds',
      '<p><strong>a</strong>b<strong>c</strong> x a<strong>b</strong>c</p>',
      (editor: Editor) => editor.state.tr.addMark(2, 3, editor.schema.marks.bold.create()),
      'a<strong>b</strong>c',
      '<p><strong>abc</strong></p><p> x a<strong>b</strong>c</p>',
    ],
    [
      'removes',
      '<p><strong>abc</strong> x abc</p>',
      (editor: Editor) => editor.state.tr.removeMark(2, 3, editor.schema.marks.bold),
      'abc',
      '<p><strong>a</strong>b<strong>c</strong></p><p> x abc</p>',
    ],
  ])(
    'keeps formatting that another change %s inside the composed word',
    async (_label, content, change, headHTML, expected) => {
      createEditor(content, 4)
      composeEnter('abc')
      editor.view.dispatch(change(editor))
      // The moved text ends like the composed word, so reading the split maps the caret back
      splitWithHead(headHTML, ' x abc')

      await endComposition('abc\n')

      expect(editor.getHTML()).toBe(expected)
    },
  )

  it('keeps formatting that another change adds before the caret', async () => {
    createEditor('<p>Hello rest</p>', 6)
    composeEnter('Hello')
    splitNatively(5)
    flushDOMChanges(editor.view)
    editor.view.dispatch(editor.state.tr.addMark(1, 6, editor.schema.marks.bold.create()))

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p><strong>Hello</strong></p><p> rest</p>')
  })

  it('splits after a word the keyboard makes longer at the end of a paragraph', async () => {
    createEditor('<p>I can</p>', 6)
    composeEnter('can')
    ;(contentDOM().firstChild as Text).data = "I can't"

    await endComposition("can't\n")

    expect(editor.getHTML()).toBe("<p>I can't</p><p></p>")
    expect(editor.state.selection.from).toBe(10)
  })

  it('splits after a word the keyboard corrects at the end of a paragraph', async () => {
    createEditor('<p>I taht</p>', 7)
    composeEnter('taht')
    ;(contentDOM().firstChild as Text).data = 'I that'

    await endComposition('that\n')

    expect(editor.getHTML()).toBe('<p>I that</p><p></p>')
    expect(editor.state.selection.from).toBe(9)
  })

  it('does not split twice at the end of a paragraph', async () => {
    createEditor('<p>Hello</p>', 6)
    composeEnter('Hello')
    editor.commands.splitBlock()

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hello</p><p></p>')
  })

  it('does not restore text when its paragraph is deleted during the composition', async () => {
    createEditor('<p>Other</p><p>Second line of text here</p>', 19)
    composeEnter('line')
    splitNatively(11, 1)
    flushDOMChanges(editor.view)
    editor.commands.deleteRange({ from: 7, to: editor.state.doc.content.size })

    await endComposition('line\n')

    expect(editor.getHTML()).toBe('<p>Other</p>')
  })

  it('does not restore text that another change deleted during the composition', async () => {
    createEditor('<p>Hello rest</p>', 6)
    composeEnter('Hello')
    editor.commands.deleteRange({ from: 6, to: 11 })

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hello</p>')
  })

  it.each([
    [
      'inserts text into it',
      (editor: Editor) => editor.state.tr.insert(8, editor.schema.text('X')),
      ' rXest',
    ],
    ['deletes part of it', (editor: Editor) => editor.state.tr.delete(7, 9), ' st'],
  ])(
    'restores the text after the caret when another change %s before the browser moves it',
    async (_label, change, tail) => {
      createEditor('<p>Hello rest</p>', 6)
      composeEnter('Hello')
      editor.view.dispatch(change(editor))
      splitWithHead('Hello', tail)

      await endComposition('Hello\n')

      expect(editor.getHTML()).toBe(`<p>Hello</p><p>${tail}</p>`)
      expect(editor.view.dom.querySelectorAll('[data-node-view-content-react]')).toHaveLength(2)
    },
  )

  it('keeps formatting that another change gives the text after the caret', async () => {
    createEditor('<p>Hello rest</p>', 6)
    composeEnter('Hello')
    editor.view.dispatch(editor.state.tr.addMark(6, 11, editor.schema.marks.bold.create()))
    splitWithHead('Hello', ' rest')

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hello</p><p><strong> rest</strong></p>')
  })

  it('keeps the text after the caret when another change rewrites the text before it', async () => {
    createEditor('<p>Hello rest</p>', 6)
    composeEnter('Hello')
    splitNatively(5)
    flushDOMChanges(editor.view)
    editor.commands.insertContentAt({ from: 1, to: 6 }, 'Hi')

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hi</p><p> rest</p>')
    expect(editor.state.selection.from).toBe(5)
  })

  it('keeps the text after the caret when another change inserts text at the caret', async () => {
    createEditor('<p>Second line of text here</p>', 12)
    composeEnter('line')
    splitNatively(11)
    flushDOMChanges(editor.view)
    editor.commands.insertContentAt(12, 'X')

    await endComposition('line\n')

    expect(editor.getHTML()).toBe('<p>Second lineX</p><p> of text here</p>')
  })

  it('removes the copy of the text after the caret when it leaves the repair to ProseMirror', async () => {
    createEditor('<p>Hello rest</p>', 6)
    composeEnter('Hello')
    splitNatively(5)
    editor.commands.insertContentAt({ from: 1, to: 6 }, 'Hi')

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hi rest</p>')
    expect(editor.view.dom.querySelectorAll('[data-node-view-content-react]')).toHaveLength(1)
  })

  it('does not copy the text after the caret when another change only formats it', async () => {
    createEditor('<p>Hello rest</p>', 6)
    composeEnter('Hello')
    editor.view.dispatch(editor.state.tr.addMark(6, 11, editor.schema.marks.bold.create()))

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hello<strong> rest</strong></p>')
  })

  it('leaves a split that is already in the document alone', async () => {
    createEditor('<p>Second line of text here</p>', 12)
    composeEnter('line')
    editor.commands.splitBlock()

    await endComposition('line\n')

    expect(editor.getHTML()).toBe('<p>Second line</p><p> of text here</p>')
  })

  it('splits at the start of a paragraph that needs inline content', async () => {
    createEditor('<p>Hello</p>', 1, ReactParagraph.extend({ content: 'inline+' }))
    composeEnter('')
    splitNatively(0)

    await endComposition('\n')

    expect(editor.getHTML()).toBe('<p><br></p><p>Hello</p>')
  })

  it('ignores a composition that does not end with Enter', async () => {
    createEditor('<p>Second line of text here</p>', 12)
    composeEnter('line')

    await endComposition('line')

    expect(editor.getHTML()).toBe('<p>Second line of text here</p>')
  })

  it('leaves paragraphs without a React node view alone', async () => {
    createEditor('<p>Hello</p>', 6, Paragraph)
    composeEnter('Hello')

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hello</p>')
  })

  it('leaves desktop input alone', async () => {
    createEditor('<p>Hello</p>', 6)
    vi.stubGlobal('navigator', { platform: 'Linux x86_64', userAgent: 'Linux' })
    composeEnter('Hello')

    await endComposition('Hello\n')

    expect(editor.getHTML()).toBe('<p>Hello</p>')
  })
})
