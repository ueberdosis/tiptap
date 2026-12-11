import { Editor, Node } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { ListKeymap } from '../../src/keymap/index.js'

describe('ListKeymap list gaps', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  function createEditor(content: string) {
    editor = new Editor({
      extensions: [StarterKit.configure({ trailingNode: false })],
      content,
    })
  }

  function pressKey(key: string) {
    return editor.view.someProp('handleKeyDown', handler =>
      handler(editor.view, new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })),
    )
  }

  it.each([
    ['Backspace', 'one', 3],
    ['Delete', 'two', 0],
  ])('joins lists with %s in the empty paragraph', (key, text, offset) => {
    const original = '<ul><li><p>one</p></li></ul><p></p><ul><li><p>two</p></li></ul>'
    createEditor(original)
    const gap = editor.state.doc.child(0).nodeSize + 1
    editor.commands.setTextSelection(gap)
    let transactions = 0
    editor.on('transaction', () => {
      transactions += 1
    })

    expect(pressKey(key)).toBe(true)
    expect(transactions).toBe(1)
    expect(editor.getHTML()).toBe('<ul><li><p>one</p></li><li><p>two</p></li></ul>')
    expect(editor.state.selection.$from.parent.textContent).toBe(text)
    expect(editor.state.selection.$from.parentOffset).toBe(offset)
    expect(editor.commands.undo()).toBe(true)
    expect(editor.getHTML()).toBe(original)
    expect(editor.state.selection.from).toBe(gap)
  })

  it('joins lists with Delete at the end of the last nested item', () => {
    const firstItem = '<li><p>one</p><ul><li><p>sub</p></li></ul></li>'
    const secondItem = '<li><p>two</p></li>'
    const original = `<ul>${firstItem}</ul><p></p><ul>${secondItem}</ul>`
    createEditor(original)
    const endOfNestedItem = editor.state.doc.child(0).nodeSize - 5
    editor.commands.setTextSelection(endOfNestedItem)
    expect(editor.state.selection.$from.parent.textContent).toBe('sub')
    expect(editor.state.selection.$from.parentOffset).toBe(3)

    expect(pressKey('Delete')).toBe(true)
    expect(editor.getHTML()).toBe(`<ul>${firstItem}${secondItem}</ul>`)
    expect(editor.state.selection.from).toBe(endOfNestedItem)
    expect(editor.commands.undo()).toBe(true)
    expect(editor.getHTML()).toBe(original)
  })

  it('joins lists with the keyboardShortcut command', () => {
    const original = '<ul><li><p>one</p></li></ul><p></p><ul><li><p>two</p></li></ul>'
    createEditor(original)
    editor.commands.setTextSelection(editor.state.doc.child(0).nodeSize + 1)

    expect(editor.commands.keyboardShortcut('Delete')).toBe(true)
    expect(editor.getHTML()).toBe('<ul><li><p>one</p></li><li><p>two</p></li></ul>')
    expect(editor.commands.undo()).toBe(true)
    expect(editor.getHTML()).toBe(original)
  })

  it('keeps the Backspace shortcut caret at the end of the first list item', () => {
    createEditor('<ul><li><p>one</p></li></ul><p></p><ul><li><p>two</p></li></ul>')
    editor.commands.setTextSelection(editor.state.doc.child(0).nodeSize + 1)

    expect(editor.commands.keyboardShortcut('Backspace')).toBe(true)
    expect(editor.state.selection.$from.parent.textContent).toBe('one')
    expect(editor.state.selection.$from.parentOffset).toBe(3)

    editor.commands.insertContent('!')
    expect(editor.getHTML()).toBe('<ul><li><p>one!</p></li><li><p>two</p></li></ul>')
  })

  it('maps the Backspace shortcut caret through an earlier chain step', () => {
    createEditor('<ul><li><p>one</p></li></ul><p></p><ul><li><p>two</p></li></ul>')
    editor.commands.setTextSelection(editor.state.doc.child(0).nodeSize + 1)

    expect(
      editor
        .chain()
        .insertContentAt(0, '<p>prefix</p>', { updateSelection: false })
        .keyboardShortcut('Backspace')
        .run(),
    ).toBe(true)
    expect(editor.getHTML()).toBe('<p>prefix</p><ul><li><p>one</p></li><li><p>two</p></li></ul>')
    expect(editor.state.selection.$from.parent.textContent).toBe('one')
    expect(editor.state.selection.$from.parentOffset).toBe(3)
  })

  it.each(['keypress', 'command'])(
    'undoes a %s join separately from the edit that created the gap',
    trigger => {
      const original = '<ul><li><p>one</p></li></ul><p></p><ul><li><p>two</p></li></ul>'
      createEditor('<p></p>')
      editor.commands.setContent(original)
      editor.commands.setTextSelection(editor.state.doc.child(0).nodeSize + 1)

      expect(
        trigger === 'keypress' ? pressKey('Delete') : editor.commands.keyboardShortcut('Delete'),
      ).toBe(true)
      expect(editor.commands.undo()).toBe(true)
      expect(editor.getHTML()).toBe(original)
      expect(editor.commands.undo()).toBe(true)
      expect(editor.getHTML()).toBe('<p></p>')
    },
  )

  it('joins explicit and implicit numeric ordered lists', () => {
    createEditor('<ol start="4"><li>one</li></ol><p></p><ol type="1"><li>two</li></ol>')
    editor.commands.setTextSelection(editor.state.doc.child(0).nodeSize + 1)

    expect(pressKey('Delete')).toBe(true)
    expect(editor.getHTML()).toBe('<ol start="4"><li><p>one</p></li><li><p>two</p></li></ol>')
  })

  it.each([
    ['<ul><li><p>one</p></li></ul>', '<ol><li><p>two</p></li></ol>'],
    ['<ol><li><p>one</p></li></ol>', '<ol type="a"><li><p>two</p></li></ol>'],
  ])('removes the gap without joining incompatible lists', (before, after) => {
    createEditor(`${before}<p></p>${after}`)
    editor.commands.setTextSelection(editor.state.doc.child(0).nodeSize + 1)

    expect(pressKey('Backspace')).toBe(true)
    expect(editor.getHTML()).toBe(`${before}${after}`)
  })

  it('removes the gap without joining custom lists that only allow one item', () => {
    const CustomList = Node.create({
      name: 'customList',
      group: 'block',
      content: 'listItem',
      parseHTML() {
        return [{ tag: 'ul[data-custom-list]', priority: 60 }]
      },
      renderHTML() {
        return ['ul', { 'data-custom-list': '' }, 0]
      },
    })
    editor = new Editor({
      extensions: [
        StarterKit.configure({ listKeymap: false, trailingNode: false }),
        CustomList,
        ListKeymap.configure({
          listTypes: [{ itemName: 'listItem', wrapperNames: ['customList'] }],
        }),
      ],
      content:
        '<ul data-custom-list><li>one</li></ul><p></p><ul data-custom-list><li>two</li></ul>',
    })
    editor.commands.setTextSelection(editor.state.doc.child(0).nodeSize + 1)

    expect(pressKey('Backspace')).toBe(true)
    expect(editor.state.doc.childCount).toBe(2)
    expect(editor.state.doc.child(0).type.name).toBe('customList')
    expect(editor.state.doc.child(1).type.name).toBe('customList')
    expect(editor.state.doc.textContent).toBe('onetwo')
    expect(() => editor.state.doc.check()).not.toThrow()
  })
})
