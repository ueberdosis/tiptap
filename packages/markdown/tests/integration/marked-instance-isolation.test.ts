import { Editor } from '@tiptap/core'
import { Document } from '@tiptap/extension-document'
import { BulletList, ListItem, TaskItem, TaskList } from '@tiptap/extension-list'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { Markdown, MarkdownManager } from '@tiptap/markdown'
import { marked } from 'marked'
import { describe, expect, it } from 'vite-plus/test'

const withoutTaskList = [Document, Paragraph, Text, BulletList, ListItem]
const withTaskList = [...withoutTaskList, TaskList, TaskItem]

describe('MarkdownManager marked instance isolation', () => {
  it('keeps task list tokenizers out of editors without the extension', () => {
    const markdown = '- [ ] buy milk\n- [x] walk dog'
    const plain = new MarkdownManager({ extensions: withoutTaskList })
    const before = plain.parse(markdown)
    const tasks = new MarkdownManager({ extensions: withTaskList })

    expect(tasks.parse(markdown).content?.[0].type).toBe('taskList')
    expect(plain.parse(markdown)).toEqual(before)
    expect(new MarkdownManager({ extensions: withoutTaskList }).parse(markdown)).toEqual(before)
    expect(before.content).toHaveLength(1)
    expect(before.content?.[0].type).toBe('bulletList')
  })

  it('does not register editor tokenizers on the global marked instance', () => {
    const before = marked.defaults.extensions?.block?.length

    new MarkdownManager({ extensions: withTaskList })

    expect(marked.defaults.extensions?.block?.length).toBe(before)
  })

  it('inherits global extensions without adding local tokenizers to them', () => {
    const { extensions } = marked.defaults
    marked.setOptions({ extensions: null })
    marked.use({
      extensions: [
        {
          name: 'globalProbe',
          level: 'block',
          tokenizer: src => (src.startsWith('::') ? { type: 'globalProbe', raw: src } : undefined),
        },
      ],
    })

    try {
      const before = marked.defaults.extensions?.block?.slice()
      const manager = new MarkdownManager({ extensions: withTaskList })

      expect(manager.instance.lexer('::')[0].type).toBe('globalProbe')
      expect(marked.defaults.extensions?.block).toEqual(before)
    } finally {
      marked.setOptions({ extensions })
    }
  })

  it('uses the original context for inherited tokenizer, renderer, and hook plugins', () => {
    const { tokenizer, renderer, hooks } = marked.defaults
    marked.setOptions({ tokenizer: null, renderer: null, hooks: null })
    marked.use({
      tokenizer: { codespan: () => false },
      renderer: { paragraph: () => false },
      hooks: {
        preprocess(markdown) {
          return this.options.gfm ? markdown.replace('greeting', 'hello') : markdown
        },
      },
    })

    try {
      const { instance } = new MarkdownManager({
        extensions: withoutTaskList,
        markedOptions: { gfm: true },
      })

      expect(instance('greeting `world`')).toBe('<p>hello <code>world</code></p>\n')
    } finally {
      marked.setOptions({ tokenizer, renderer, hooks })
    }
  })

  it('copies existing global settings and keeps editor options local', () => {
    const { breaks } = marked.defaults
    marked.setOptions({ breaks: true })

    try {
      const local = new MarkdownManager({
        extensions: withoutTaskList,
        markedOptions: { breaks: false },
      })
      const inherited = new MarkdownManager({ extensions: withoutTaskList })

      expect(local.instance.defaults.breaks).toBe(false)
      expect(inherited.instance.defaults.breaks).toBe(true)
      expect(marked.defaults.breaks).toBe(true)
    } finally {
      marked.setOptions({ breaks })
    }
  })

  it('keeps the public parser callable and its methods chainable', async () => {
    const editor = new Editor({ extensions: [...withoutTaskList, Markdown] })
    const other = new MarkdownManager({ extensions: withoutTaskList })

    try {
      const parse = editor.markdown!.instance

      expect(parse).toBe(parse.parse)
      expect(parse('hello', { async: false })).toBe('<p>hello</p>\n')
      expect(await parse('hello', { async: true })).toBe('<p>hello</p>\n')
      expect(parse.use({ breaks: true }).setOptions({ gfm: true })).toBe(parse)
      expect(parse('a\nb')).toBe('<p>a<br>b</p>\n')
      expect(parse.parser(parse.lexer('a\nb'))).toBe('<p>a<br>b</p>\n')
      expect(other.instance('a\nb')).toBe('<p>a\nb</p>\n')
    } finally {
      editor.destroy()
    }
  })

  it('uses an explicitly supplied parser as-is', () => {
    const injected = new MarkdownManager({ extensions: [] }).instance
    const manager = new MarkdownManager({
      marked: injected,
      markedOptions: { breaks: true },
      extensions: withoutTaskList,
    })

    expect(manager.instance).toBe(injected)
    expect(injected.defaults.breaks).toBe(true)
  })
})
