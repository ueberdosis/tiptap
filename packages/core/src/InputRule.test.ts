import Code from '@tiptap/extension-code'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { Editor } from './Editor.js'
import { Extension } from './Extension.js'
import { Node } from './Node.js'

// minimal stand-in for a mention-like node. inline atoms expand to %leaf% (6 chars)
// in getTextContentFromNodes but only take up 1 position in the doc,
// which used to break the input rule range math
const InlineAtom = Node.create({
  name: 'inlineAtom',
  group: 'inline',
  inline: true,
  atom: true,
  parseHTML: () => [{ tag: 'span[data-atom]' }],
  renderHTML: () => ['span', { 'data-atom': '' }],
})

// same as above, but with a custom text representation instead of the %leaf% fallback
const InlineAtomWithText = Node.create({
  name: 'inlineAtomWithText',
  group: 'inline',
  inline: true,
  atom: true,
  parseHTML: () => [{ tag: 'span[data-atom-text]' }],
  renderHTML: () => ['span', { 'data-atom-text': '' }],
  renderText: () => '@mention',
})

const createEditor = (content: string) =>
  new Editor({
    extensions: [Document, Paragraph, Text, InlineAtom, InlineAtomWithText, Code],
    content,
  })

const typeAtEndOfParagraph = (editor: Editor, char: string) => {
  const pos = editor.state.doc.content.size - 1

  editor.commands.setTextSelection(pos)

  return editor.view.someProp('handleTextInput', f => f(editor.view, pos, pos, char))
}

describe('input rules with inline atom nodes', () => {
  let editor: Editor

  afterEach(() => {
    editor.destroy()
  })

  it('does not crash when the match spans an inline atom (#7933)', () => {
    editor = createEditor('<p>`a<span data-atom></span></p>')

    expect(() => typeAtEndOfParagraph(editor, '`')).not.toThrow()
  })

  it('does not apply the rule when the match spans an inline atom', () => {
    editor = createEditor('<p>`a<span data-atom></span></p>')

    const handled = typeAtEndOfParagraph(editor, '`')

    // someProp returns undefined when the handler declines the input
    expect(handled).toBeFalsy()
    expect(editor.getHTML()).not.toContain('<code>')
  })

  it('does not crash with multiple atoms inside the match', () => {
    editor = createEditor(
      '<p>`a<span data-atom></span><span data-atom></span><span data-atom></span></p>',
    )

    expect(() => typeAtEndOfParagraph(editor, '`')).not.toThrow()
  })

  it('does not corrupt preceding text when the match spans an atom (#7833)', () => {
    // with enough text before the backtick the miscalculated range stays positive,
    // so instead of crashing it used to silently mark/replace the wrong content
    editor = createEditor('<p>hello world `a<span data-atom></span></p>')

    expect(() => typeAtEndOfParagraph(editor, '`')).not.toThrow()
    expect(editor.getHTML()).toBe('<p>hello world `a<span data-atom=""></span></p>')
  })

  it('does not apply the rule when the match spans an atom with a custom text representation', () => {
    editor = createEditor('<p>hello `a<span data-atom-text></span></p>')

    const handled = typeAtEndOfParagraph(editor, '`')

    expect(handled).toBeFalsy()
    expect(editor.getHTML()).toBe('<p>hello `a<span data-atom-text=""></span></p>')
  })

  it('still applies input rules to plain text', () => {
    editor = createEditor('<p>some `code</p>')

    const handled = typeAtEndOfParagraph(editor, '`')

    expect(handled).toBe(true)
    expect(editor.getHTML()).toContain('<code>code</code>')
  })

  it('still applies input rules when an atom precedes the match', () => {
    editor = createEditor('<p><span data-atom></span>x `code</p>')

    const handled = typeAtEndOfParagraph(editor, '`')

    expect(handled).toBe(true)
    expect(editor.getHTML()).toContain('<code>code</code>')
  })
})

const versionBumpKey = new PluginKey('versionBump')

// appends a doc change whenever text is inserted, like version-tracking
// extensions do. this used to make the input rule transaction go stale
const VersionBump = Extension.create({
  name: 'versionBump',

  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading'],
        attributes: { version: { default: 0 } },
      },
    ]
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: versionBumpKey,
        appendTransaction: (transactions, _oldState, newState) => {
          if (!transactions.some(tr => tr.docChanged && !tr.getMeta(versionBumpKey))) {
            return
          }

          const firstNode = newState.doc.firstChild

          if (!firstNode || firstNode.attrs.version === undefined) {
            return
          }

          const tr = newState.tr.setNodeMarkup(0, undefined, {
            ...firstNode.attrs,
            version: firstNode.attrs.version + 1,
          })

          tr.setMeta(versionBumpKey, true)

          return tr
        },
      }),
    ]
  },
})

describe('input rules with appended transactions', () => {
  let editor: Editor

  afterEach(() => {
    editor.destroy()
  })

  it('applies input rules when a plugin appends doc changes on text insertion (#8709)', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, Heading, VersionBump],
      content: '<p>#</p>',
    })

    const handled = typeAtEndOfParagraph(editor, ' ')

    expect(handled).toBe(true)
    expect(editor.state.doc.firstChild?.type.name).toBe('heading')
  })
})
