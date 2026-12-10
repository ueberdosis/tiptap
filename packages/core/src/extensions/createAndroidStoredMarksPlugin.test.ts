import Bold from '@tiptap/extension-bold'
import Document from '@tiptap/extension-document'
import Italic from '@tiptap/extension-italic'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import type { Transaction } from '@tiptap/pm/state'
import { TextSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from '../Editor.js'

let editor: Editor

function createEditor(content = '<p>prose</p>', android = true, enabled = true) {
  vi.stubGlobal('navigator', { userAgent: android ? 'Android' : 'Linux' })
  editor = new Editor({
    extensions: [Document, Paragraph, Text, Bold, Italic],
    content,
    enableCoreExtensions: { keymap: enabled },
  })
  editor.commands.setTextSelection(editor.state.doc.content.size - 1)
  return editor
}

function reconcile(text: string, from = 1, to = editor.state.doc.content.size - 1) {
  editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
  editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, from)))
  const transaction = editor.state.tr.insertText(text, from, to).setMeta('composition', 1)

  transaction.setSelection(TextSelection.create(transaction.doc, from + text.length))
  editor.view.dispatch(transaction)
}

function replaceComposition(
  from: number,
  to: number,
  text: string,
  caret: number,
  composition = 1,
) {
  editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
  const transaction = editor.state.tr.insertText(text, from, to).setMeta('composition', composition)

  transaction.setSelection(TextSelection.create(transaction.doc, caret))
  editor.view.dispatch(transaction)
}

afterEach(() => {
  editor?.destroy()
  vi.unstubAllGlobals()
})

describe('Android stored marks during composition', () => {
  it('preserves toggled marks after composition reconciles its selection', () => {
    createEditor()
    editor.commands.toggleBold()

    reconcile('prosemirror')

    expect(editor.getHTML()).toBe('<p>prose<strong>mirror</strong></p>')
  })

  it('restores marks removed from previously composed text', () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('prosemirror')
    reconcile('prosemirrors')

    expect(editor.getHTML()).toBe('<p>prose<strong>mirrors</strong></p>')
  })

  it('keeps multiple marks', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.commands.toggleItalic()

    reconcile('prosemirror')

    expect(editor.getHTML()).toBe('<p>prose<strong><em>mirror</em></strong></p>')
  })

  it('preserves requested mark attributes', () => {
    vi.stubGlobal('navigator', { userAgent: 'Android' })
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Bold.extend({
          addAttributes: () => ({ tone: { default: 'normal', renderHTML: () => ({}) } }),
        }),
      ],
      content: '<p>prose</p>',
    })
    editor.commands.setTextSelection(6)
    editor.commands.setMark('bold', { tone: 'accent' })
    reconcile('prosemirror')

    expect(editor.state.doc.firstChild?.lastChild?.marks[0].attrs.tone).toBe('accent')
    expect(editor.state.doc.firstChild?.firstChild?.marks).toEqual([])
  })
})

describe('Android successive mark toggles', () => {
  it('preserves earlier formatted characters after toggling the mark off', () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('prosemirror')
    editor.commands.toggleBold()
    reconcile('prosemirrors')

    expect(editor.getHTML()).toBe('<p>prose<strong>mirror</strong>s</p>')
  })

  it('preserves multiple mark sets across whole-word replacements', () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('prosemirror')
    editor.commands.toggleItalic()
    reconcile('prosemirrors')
    editor.commands.toggleBold()
    reconcile('prosemirrorsx')

    expect(editor.getHTML()).toBe('<p>prose<strong>mirror<em>s</em></strong><em>x</em></p>')
  })

  it('restores earlier mark intervals after the keyboard temporarily deletes its word', () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('prosemirror')
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(
      editor.state.tr.delete(1, editor.state.doc.content.size - 1).setMeta('composition', 1),
    )
    reconcile('prosemirrors', 1, 1)

    expect(editor.getHTML()).toBe('<p>prose<strong>mirror</strong>s</p>')
  })
})

describe('Android stored mark boundaries', () => {
  it('maps surviving formatting boundaries through earlier insertions', () => {
    createEditor('<p><strong>pro</strong>se</p>')
    editor.commands.toggleItalic()
    const transaction = editor.state.tr
      .replaceWith(2, 2, editor.schema.text('X', [editor.schema.marks.bold.create()]))
      .replaceWith(7, 7, editor.schema.text('!'))

    transaction.setSelection(TextSelection.create(transaction.doc, 8))
    editor.view.dispatch(transaction.setMeta('composition', 1))

    expect(editor.getHTML()).toBe('<p><strong>pXro</strong>se<em>!</em></p>')
  })

  it.each(['', '!'])(
    'keeps the toggle boundary across a shared suffix and subsequent insertion "%s"',
    suffix => {
      createEditor('<p><strong>pro</strong>se</p>')
      editor.commands.toggleItalic()
      editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
      const transaction = editor.state.tr.replaceWith(1, 4, editor.schema.text('proseca'))

      if (suffix) {
        transaction.insertText(suffix, 10)
      }

      transaction.setSelection(TextSelection.create(transaction.doc, 10 + suffix.length))
      editor.view.dispatch(transaction.setMeta('composition', 1))

      expect(editor.getHTML()).toBe(`<p><strong>pro</strong>se<em>case${suffix}</em></p>`)
    },
  )

  it.each(['mirror', 'e'])(
    'preserves mixed prefix formatting when composing the suffix %s',
    suffix => {
      createEditor('<p><strong>pro</strong>se</p>')
      editor.commands.toggleItalic()

      editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
      const transaction = editor.state.tr.replaceWith(1, 6, editor.schema.text(`prose${suffix}`))

      transaction.setSelection(TextSelection.create(transaction.doc, 6 + suffix.length))
      editor.view.dispatch(transaction.setMeta('composition', 1))

      expect(editor.getHTML()).toBe(`<p><strong>pro</strong>se<em>${suffix}</em></p>`)
    },
  )

  it('restores mixed prefix marks after temporary composition deletion', () => {
    createEditor('<p><strong>pro</strong>se</p>')
    editor.commands.toggleItalic()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 6).setMeta('composition', 1))
    reconcile('prosemirror', 1, 1)

    expect(editor.getHTML()).toBe('<p><strong>pro</strong>se<em>mirror</em></p>')
  })

  it('uses the composition caret to distinguish an insertion inside repeated text', () => {
    createEditor('<p>aaaa</p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)))
    const transaction = editor.state.tr.insertText('aaaaa', 1, 5)

    transaction.setSelection(TextSelection.create(transaction.doc, 4))
    editor.view.dispatch(transaction.setMeta('composition', 1))

    expect(editor.getHTML()).toBe('<p>aa<strong>a</strong>aa</p>')
    expect(editor.state.selection.from).toBe(4)
  })

  it('formats an appended character that matches the existing suffix', () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('prosee')

    expect(editor.getHTML()).toBe('<p>prose<strong>e</strong></p>')
  })

  it('does not apply a toggle to corrected text before its boundary', () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('prasemirror')

    expect(editor.getHTML()).toBe('<p>prase<strong>mirror</strong></p>')
  })

  it('keeps the toggle boundary at the end of a word that composition shortens', () => {
    createEditor()
    editor.commands.toggleItalic()
    reconcile('rose')
    reconcile('roses')

    expect(editor.getHTML()).toBe('<p>rose<em>s</em></p>')

    reconcile('rosesx')

    expect(editor.getHTML()).toBe('<p>rose<em>sx</em></p>')
  })

  it('follows an autocorrection that adds a character before the toggle', () => {
    createEditor('<p>helo</p>')
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    // Gboard sends the correction and the typed space as one change
    const transaction = editor.state.tr.insertText('lo ', 4, 5)

    transaction.setSelection(TextSelection.create(transaction.doc, 7))
    editor.view.dispatch(transaction.setMeta('composition', 1))

    expect(editor.getHTML()).toBe('<p>hello<strong> </strong></p>')
  })

  it('follows an autocorrection when the keyboard replaces the whole word', () => {
    createEditor('<p>helo</p>')
    editor.commands.toggleBold()
    reconcile('hello!')

    expect(editor.getHTML()).toBe('<p>hello<strong>!</strong></p>')
  })

  it.each([
    ['the whole word', 1, 'address '],
    ['only the changed letters', 3, 'dress '],
  ])(
    'keeps a corrected word plain when only the space follows the toggle (%s)',
    (_label, from, text) => {
      createEditor('<p>adres</p>')
      editor.commands.toggleBold()
      replaceComposition(from, 6, text, 9)

      expect(editor.getHTML()).toBe('<p>address<strong> </strong></p>')
    },
  )

  it.each([
    ['an insertion', 6, 'mirror '],
    ['a whole word replace', 1, 'prosemirror '],
  ])('formats a word and space typed after the toggle in one update (%s)', (_, from, text) => {
    createEditor()
    editor.commands.toggleBold()
    replaceComposition(from, 6, text, 13)

    expect(editor.getHTML()).toBe('<p>prose<strong>mirror </strong></p>')
  })

  it.each([
    ['acros', 6, 's ', '<p>across<strong> </strong></p>'],
    ['acros', 1, 'across ', '<p>across<strong> </strong></p>'],
    ['acros', 6, 's.', '<p>across<strong>.</strong></p>'],
    ['acro', 5, 'ss ', '<p>across<strong> </strong></p>'],
    ['succes', 7, 's ', '<p>success<strong> </strong></p>'],
    ['don', 4, "'t ", "<p>don't<strong> </strong></p>"],
    ['a𐐨', 4, 's ', '<p>a𐐨s<strong> </strong></p>'],
  ])(
    'keeps %s plain when the keyboard completes it (from %i with "%s")',
    (word, from, text, html) => {
      createEditor(`<p>${word}</p>`)
      editor.commands.toggleBold()
      // Gboard inserts the missing letters without the requested marks
      reconcile(text, from, word.length + 1)

      expect(editor.getHTML()).toBe(html)
    },
  )

  it.each([
    ['acrosz', 6, 6, 's ', '<p>across<strong> </strong></p>'],
    ['adresz', 3, 6, 'dress ', '<p>address<strong> </strong></p>'],
    ['adresz', 1, 6, 'address ', '<p>address<strong> </strong></p>'],
  ])(
    'keeps %s plain when the keyboard deletes text before it completes the word',
    (word, from, to, text, html) => {
      createEditor(`<p>${word}</p>`)
      editor.commands.toggleBold()
      replaceComposition(to, word.length + 1, '', to)
      reconcile(text, from, to)

      expect(editor.getHTML()).toBe(html)
    },
  )

  it('keeps a completed bold word bold when the toggle turns bold off', () => {
    createEditor('<p><strong>acros</strong></p>')
    editor.commands.toggleBold()
    reconcile('s ', 6, 6)

    expect(editor.getHTML()).toBe('<p><strong>across</strong> </p>')
  })

  it.each([
    ['an insertion', 7, 'mirror '],
    ['a whole text replace', 1, 'prose mirror '],
  ])('formats a word that the keyboard adds after a space (%s)', (_label, from, text) => {
    createEditor('<p>prose x</p>')
    editor.commands.setTextSelection(7)
    editor.commands.toggleBold()
    reconcile(text, from, 7)

    expect(editor.getHTML()).toBe('<p>prose <strong>mirror </strong>x</p>')
  })

  it('formats a word that the keyboard adds after an emoji', () => {
    createEditor('<p>prose 😀</p>')
    editor.commands.toggleBold()
    reconcile('mirror ', 9, 9)

    expect(editor.getHTML()).toBe('<p>prose 😀<strong>mirror </strong></p>')
  })

  it('formats a new word when only its first part has the requested marks', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    const word = editor.schema.text('mirror', [editor.schema.marks.bold.create()])
    const transaction = editor.state.tr.replaceWith(6, 6, [word, editor.schema.text(' ')])

    editor.view.dispatch(
      transaction.setSelection(TextSelection.create(transaction.doc, 13)).setMeta('composition', 1),
    )

    expect(editor.getHTML()).toBe('<p>prose<strong>mirror </strong></p>')
  })

  it('formats an emoji and a space that the keyboard adds after the word', () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('😀 ', 6, 6)

    expect(editor.getHTML()).toBe('<p>prose<strong>😀 </strong></p>')
  })

  it('formats letters typed one by one after the word', () => {
    createEditor('<p>acros</p>')
    editor.commands.toggleBold()
    replaceComposition(6, 6, 's', 7)
    replaceComposition(7, 7, ' ', 8)

    expect(editor.getHTML()).toBe('<p>acros<strong>s </strong></p>')
  })

  it('keeps a corrected word plain when a space already follows it', () => {
    createEditor('<p>adres more</p>')
    editor.commands.setTextSelection(6)
    editor.commands.toggleBold()
    // Gboard replaces the word from a suggestion and adds no second space
    replaceComposition(3, 5, 'dres', 8)

    expect(editor.getHTML()).toBe('<p>address more</p>')
  })

  it('formats a letter typed before an existing space', () => {
    createEditor('<p>adres more</p>')
    editor.commands.setTextSelection(6)
    editor.commands.toggleBold()
    replaceComposition(6, 6, 's', 7)

    expect(editor.getHTML()).toBe('<p>adres<strong>s</strong> more</p>')
  })

  it('does not extend the corrected word over an unchanged letter after the toggle', () => {
    createEditor('<p><strong>res</strong>s x</p>')
    editor.commands.setTextSelection(4)
    editor.commands.toggleBold()
    replaceComposition(1, 4, 'dres', 7)

    expect(editor.getHTML()).toBe('<p><strong>dres</strong>s x</p>')
  })

  it('keeps a corrected astral letter plain', () => {
    createEditor('<p>a𐐨p</p>')
    editor.commands.toggleBold()
    reconcile('a𐐩q!')

    expect(editor.getHTML()).toBe('<p>a𐐩q<strong>!</strong></p>')
  })

  it('keeps the toggle boundary after an emoji in rewritten text', () => {
    createEditor('<p><strong>a</strong>😀</p>')
    editor.commands.toggleItalic()
    reconcile('a😀b')

    expect(editor.getHTML()).toBe('<p><strong>a</strong>😀<em>b</em></p>')
  })

  it('does not split an emoji that the keyboard replaced', () => {
    createEditor('<p><strong>a</strong>😀</p>')
    editor.commands.toggleItalic()
    reconcile('a😁b')

    expect(editor.getHTML()).toBe('<p><strong>a</strong>😁<em>b</em></p>')
  })

  it.each([
    ['the whole word', 1, 4, 'the!'],
    ['the changed letters', 2, 4, 'he!'],
  ])('keeps letters that a correction moves before the toggle (%s)', (_label, from, to, text) => {
    createEditor('<p>teh</p>')
    editor.commands.toggleBold()
    replaceComposition(from, to, text, 5)

    expect(editor.getHTML()).toBe('<p>the<strong>!</strong></p>')
  })

  it.each([
    ['ba!', 'ba'],
    ['bxa!', 'bxa'],
  ])('keeps formatting boundaries in order when a correction rewrites %s', (text, plain) => {
    createEditor('<p>a<em>b</em></p>')
    editor.commands.toggleBold()
    replaceComposition(1, 3, text, text.length + 1)

    // The toggle after italic text requests both marks
    expect(editor.getHTML()).toBe(`<p>${plain}<strong><em>!</em></strong></p>`)
  })

  it('formats new text typed after the composition deletes its word', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 6).setMeta('composition', 1))
    reconcile('x', 1, 1)

    expect(editor.getHTML()).toBe('<p><strong>x</strong></p>')
  })

  it.each([
    ['the whole word', 1, 5, 'abXcd'],
    ['only the new letter', 3, 3, 'X'],
  ])('keeps the formatting of text after the caret (%s)', (_label, from, to, text) => {
    createEditor('<p>ab<em>cd</em></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    replaceComposition(from, to, text, 4)

    expect(editor.getHTML()).toBe('<p>ab<strong>X</strong><em>cd</em></p>')
  })

  it('keeps the new letter before the caret when the keyboard rewrites the text after it', () => {
    createEditor('<p>ab<em>cd</em></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    replaceComposition(1, 5, 'abXd', 4)

    expect(editor.getHTML()).toBe('<p>ab<strong>X</strong><em>d</em></p>')
  })

  it('keeps the formatting of text after the caret when the keyboard moves the caret past it', () => {
    createEditor('<p>ab<em>cd</em></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    replaceComposition(1, 5, 'abXcd', 6)

    expect(editor.getHTML()).toBe('<p>ab<strong>X</strong><em>cd</em></p>')
  })

  it('keeps the rest of a deleted word when one transaction deletes it and restores its start', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(
      editor.state.tr.delete(1, 6).insertText('pro', 1).setMeta('composition', 1),
    )
    replaceComposition(4, 4, 'seX', 7)

    expect(editor.getHTML()).toBe('<p>prose<strong>X</strong></p>')
  })

  it('keeps the formatting of text after the caret when one transaction deletes and rewrites the word', () => {
    createEditor('<p>ab<em>cd</em></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    const transaction = editor.state.tr.delete(1, 5).insert(1, editor.schema.text('abX'))

    editor.view.dispatch(
      transaction.setSelection(TextSelection.create(transaction.doc, 4)).setMeta('composition', 1),
    )
    replaceComposition(4, 4, 'cd', 4)

    expect(editor.getHTML()).toBe('<p>ab<strong>X</strong><em>cd</em></p>')
  })

  it.each([
    ['before the caret', '<p>a</p>', 2, 1, 2, '😀!', 4, '<p>😀<strong>!</strong></p>'],
    ['after the caret', '<p>ab<em>c</em></p>', 3, 1, 4, 'ab😀', 3, '<p>ab<em>😀</em></p>'],
  ])(
    'does not split an emoji the keyboard inserts %s',
    (_label, content, caret, from, to, text, newCaret, html) => {
      createEditor(content)
      editor.commands.setTextSelection(caret)
      editor.commands.toggleBold()
      editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
      const transaction = editor.state.tr.replaceWith(from, to, editor.schema.text(text))

      editor.view.dispatch(
        transaction
          .setSelection(TextSelection.create(transaction.doc, newCaret))
          .setMeta('composition', 1),
      )

      expect(editor.getHTML()).toBe(html)
    },
  )

  it('keeps the rest of a deleted word when the keyboard restores it in parts', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 6).setMeta('composition', 1))
    reconcile('pro', 1, 1)
    reconcile('seX', 4, 4)

    expect(editor.getHTML()).toBe('<p>prose<strong>X</strong></p>')
  })

  it('keeps the formatting of text after the caret when the keyboard deletes and restores its word', () => {
    createEditor('<p>ab<em>cd</em></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 5).setMeta('composition', 1))
    replaceComposition(1, 1, 'abXcd', 4)

    expect(editor.getHTML()).toBe('<p>ab<strong>X</strong><em>cd</em></p>')
  })

  it('keeps the formatting of text between a deleted word and the toggle', () => {
    createEditor('<p><strong>ab</strong>cd<em>ef</em></p>')
    editor.commands.toggleBold()
    replaceComposition(1, 5, '', 1)
    reconcile('abcd', 1, 1)

    expect(editor.getHTML()).toBe('<p><strong>ab</strong>cd<em>ef</em></p>')
  })

  it.each([
    [
      'a correction in a word with bold text',
      '<p><strong>pro</strong>se</p>',
      4,
      'sex',
      '<p><strong>pro</strong>se<em>x</em></p>',
    ],
    ['a word without spaces', '<p>你好世界</p>', 3, '世界x', '<p>你好世界<em>x</em></p>'],
    [
      'a bold word end and a space',
      '<p>pro<strong>se</strong></p>',
      4,
      'se ',
      '<p>pro<strong>se<em> </em></strong></p>',
    ],
  ])(
    'keeps existing formatting when only a part of the word is deleted and restored (%s)',
    (_label, content, from, text, html) => {
      createEditor(content)
      editor.commands.toggleItalic()
      replaceComposition(from, editor.state.selection.from, '', from)
      reconcile(text, from, from)

      expect(editor.getHTML()).toBe(html)
    },
  )

  it.each([
    ['another letter', 'toggleBold', 'mirs', '<p>prose<strong>mir</strong>s</p>'],
    ['a space', 'toggleItalic', 'mir ', '<p>prose<strong>mir<em> </em></strong></p>'],
  ] as const)(
    'keeps an earlier toggle when its text is deleted and restored with %s',
    (_label, secondToggle, text, html) => {
      createEditor()
      editor.commands.toggleBold()
      replaceComposition(6, 6, 'mir', 9)
      editor.commands[secondToggle]()
      replaceComposition(6, 9, '', 6)
      reconcile(text, 6, 6)

      expect(editor.getHTML()).toBe(html)
    },
  )

  it('keeps the formatting of text after the caret when a part of the word is deleted and restored', () => {
    createEditor('<p>ab<em>cd</em></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    replaceComposition(2, 5, '', 2)
    replaceComposition(2, 2, 'bXcd', 4)

    expect(editor.getHTML()).toBe('<p>ab<strong>X</strong><em>cd</em></p>')
  })

  it('formats a letter inside a word when the rest of the word comes back with a space', () => {
    createEditor('<p>pro<em>se</em></p>')
    editor.commands.setTextSelection(4)
    editor.commands.toggleBold()
    replaceComposition(4, 6, '', 4)
    replaceComposition(4, 4, 'Xse ', 5)

    expect(editor.getHTML()).toContain('<p>pro<strong>X</strong><em>se')
  })

  it('survives a second deletion before the keyboard restores the first one', () => {
    createEditor('<p>ab<em>cd</em> x</p>')
    editor.commands.toggleItalic()
    replaceComposition(6, 7, '', 6)
    replaceComposition(1, 5, '', 1)
    reconcile('m', 1, 1)

    expect(editor.state.doc.textContent).toBe('m ')
  })

  it('keeps formatting after the caret in place while the text before it is deleted', () => {
    createEditor('<p>ab<em>c</em><strong>d</strong></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 3).setMeta('composition', 1))
    replaceComposition(1, 3, 'abXcd', 4)

    expect(editor.getHTML()).toBe('<p>ab<strong>X</strong><em>c</em><strong>d</strong></p>')
  })

  it.each([
    ['the whole word', 1, 6, 'hello!'],
    ['the changed letter', 5, 6, 'o!'],
  ])('keeps a replaced last letter before the toggle (%s)', (_label, from, to, text) => {
    createEditor('<p>hellp</p>')
    editor.commands.toggleBold()
    replaceComposition(from, to, text, 7)

    expect(editor.getHTML()).toBe('<p>hello<strong>!</strong></p>')
  })

  it('formats text typed in a new composition after the word is deleted', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 6).setMeta('composition', 1))
    replaceComposition(1, 1, 'pa', 3, 2)

    expect(editor.getHTML()).toBe('<p><strong>pa</strong></p>')
  })

  it('does not restore formatting after the caret into a new composition', () => {
    createEditor('<p>ab<em>cd</em></p>')
    editor.commands.setTextSelection(3)
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 5).setMeta('composition', 1))
    replaceComposition(1, 1, 'abcd', 5, 2)

    expect(editor.getHTML()).toBe('<p><strong>abcd</strong></p>')
  })

  it('preserves the boundary while a keyboard deletes and restores its word', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.delete(1, 6).setMeta('composition', 1))
    reconcile('prosemirror', 1, 1)

    expect(editor.getHTML()).toBe('<p>prose<strong>mirror</strong></p>')
  })

  it('preserves an explicit mark removal without stripping earlier text', () => {
    createEditor('<p><strong>prose</strong></p>')
    editor.commands.toggleBold()

    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)))
    editor.view.dispatch(
      editor.state.tr
        .replaceWith(1, 6, editor.schema.text('prosemirror', [editor.schema.marks.bold.create()]))
        .setMeta('composition', 1),
    )

    expect(editor.getHTML()).toBe('<p><strong>prose</strong>mirror</p>')
  })
})

describe('Android stored mark lifetime', () => {
  it('clears pending marks on deliberate selection changes', async () => {
    createEditor()
    editor.commands.toggleBold()
    reconcile('prosemirror')
    await new Promise(resolve => setTimeout(resolve, 0))
    editor.commands.setTextSelection(1)
    reconcile('xprosemirror')

    expect(editor.getHTML()).toBe('<p>xprosemirror</p>')
  })

  it('does not format remote or programmatic text changes', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)))
    editor.view.dispatch(editor.state.tr.insertText('remote', 1, 6))

    expect(editor.getHTML()).toBe('<p>remote</p>')
  })

  it('clears pending marks when the editor loses focus', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new FocusEvent('blur'))
    reconcile('prosemirror')

    expect(editor.getHTML()).toBe('<p>prosemirror</p>')
  })

  it('clears pending marks on pointerdown', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    reconcile('prosemirror')

    expect(editor.getHTML()).toBe('<p>prosemirror</p>')
  })

  it('does not dispatch on blur or pointerdown without pending marks', () => {
    createEditor()
    const transactions: Transaction[] = []

    editor.on('transaction', ({ transaction }) => transactions.push(transaction))
    editor.view.dom.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    editor.view.dom.dispatchEvent(new FocusEvent('blur'))

    // Ignore the blur transaction that the core focus events extension dispatches
    expect(transactions.filter(transaction => !transaction.getMeta('blur'))).toEqual([])
  })

  it('does not carry intent across a remote change during composition', () => {
    createEditor()
    editor.commands.toggleBold()
    editor.view.dom.dispatchEvent(new CompositionEvent('compositionupdate'))
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)))
    editor.view.dispatch(editor.state.tr.insertText('remote', 1, 6))
    reconcile('remoteword')

    expect(editor.getHTML()).toBe('<p>remoteword</p>')
  })
})

describe('Android stored mark activation', () => {
  it('allows disabling the workaround', () => {
    createEditor('<p>prose</p>', true, false)
    editor.commands.toggleBold()
    reconcile('prosemirror')

    expect(editor.getHTML()).toBe('<p>prosemirror</p>')
  })

  it('does not affect non-Android editors', () => {
    createEditor('<p>prose</p>', false)
    editor.commands.toggleBold()

    reconcile('prosemirror')

    expect(editor.getHTML()).toBe('<p>prosemirror</p>')
  })
})
