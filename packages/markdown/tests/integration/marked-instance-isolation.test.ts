import { Editor } from '@tiptap/core'
import { Document } from '@tiptap/extension-document'
import { BulletList, ListItem, TaskItem, TaskList } from '@tiptap/extension-list'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { Markdown, MarkdownManager } from '@tiptap/markdown'
import { Marked, marked } from 'marked'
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

  it('inherits global extensions and keeps its extension registry local', () => {
    const { extensions } = marked.defaults

    try {
      marked.setOptions({ extensions: null })
      marked.use({
        extensions: [
          {
            name: 'globalProbe',
            level: 'block',
            tokenizer: src =>
              src.startsWith('::') ? { type: 'globalProbe', raw: src } : undefined,
          },
        ],
      })

      const before = marked.defaults.extensions?.block?.slice()
      const { instance } = new MarkdownManager({ extensions: withTaskList })

      expect(instance.lexer('::')[0].type).toBe('globalProbe')
      expect(marked.defaults.extensions?.block).toEqual(before)
    } finally {
      marked.setOptions({ extensions })
    }
  })

  it('inherits global settings at creation and keeps editor options local', () => {
    const { breaks, gfm } = marked.defaults

    try {
      marked.setOptions({ breaks: true, gfm: true })
      const inherited = new MarkdownManager().instance
      const local = new MarkdownManager({
        markedOptions: { breaks: false },
        extensions: withoutTaskList,
      }).instance

      expect(inherited.parse('a\nb')).toBe('<p>a<br>b</p>\n')
      expect(local.parse('a\nb')).toBe('<p>a\nb</p>\n')
      expect(marked('a\nb')).toBe('<p>a<br>b</p>\n')

      marked.setOptions({ breaks: false })
      expect(new MarkdownManager().instance.parse('a\nb')).toBe('<p>a\nb</p>\n')
      expect(inherited.parse('a\nb')).toBe('<p>a<br>b</p>\n')
    } finally {
      marked.setOptions({ breaks, gfm })
    }
  })

  it('keeps local plugin overrides isolated and preserves inherited fallback context', () => {
    const { tokenizer, renderer, hooks } = marked.defaults

    try {
      marked.setOptions({ tokenizer: null, renderer: null, hooks: null })
      marked.use({
        tokenizer: { codespan: () => false },
        renderer: { paragraph: () => false },
        hooks: {
          preprocess(source) {
            return this.options.gfm ? source.replace('greeting', 'hello') : source
          },
        },
      })

      const local = new MarkdownManager().instance
      const other = new MarkdownManager().instance
      const source = 'greeting `world` and `fallback`\n\nplain'
      const inherited = '<p>hello <code>world</code> and <code>fallback</code></p>\n<p>plain</p>\n'

      expect(local.parse(source)).toBe(inherited)

      local.use({
        tokenizer: {
          codespan: src =>
            src.startsWith('`world`') ? { type: 'codespan', raw: '`world`', text: 'local' } : false,
        },
        renderer: {
          paragraph({ text, tokens }) {
            return text === 'plain' ? false : `<div>${this.parser.parseInline(tokens)}</div>\n`
          },
          tablecell: () => '<th>local</th>',
        },
        hooks: { preprocess: src => src.replace('greeting', 'greeting from here') },
      })

      expect(local.parse(source)).toBe(
        '<div>hello from here <code>local</code> and <code>fallback</code></div>\n<p>plain</p>\n',
      )
      expect(local.parse(source, { gfm: false })).toContain('greeting from here')
      expect(other.parse(source)).toBe(inherited)
      expect(marked(source)).toBe(inherited)
      expect(new MarkdownManager().instance.parse(source)).toBe(inherited)

      const table = '| original |\n| --- |'
      expect(local.parse(table)).toContain('<th>local</th>')
      expect(other.parse(table)).toContain('<th>original</th>')
      expect(marked(table)).toContain('<th>original</th>')
    } finally {
      marked.setOptions({ tokenizer, renderer, hooks })
    }
  })

  it('exposes a callable parser with chainable methods on the editor', async () => {
    const editor = new Editor({ extensions: [...withoutTaskList, Markdown] })

    try {
      const instance = editor.markdown?.instance
      if (typeof instance !== 'function') {
        throw new Error('Expected the default Markdown parser to be callable')
      }

      expect(instance).toBe(instance.parse)
      expect(instance('hello', { async: false })).toBe('<p>hello</p>\n')
      expect(await instance('hello', { async: true })).toBe('<p>hello</p>\n')
      expect(instance.parseInline('hello')).toBe('hello')
      expect(instance.use({ breaks: true }).setOptions({ gfm: true }).options({ gfm: true })).toBe(
        instance,
      )
      expect(instance.defaults.breaks).toBe(true)
      expect(instance('a\nb')).toBe('<p>a<br>b</p>\n')
      expect(instance.parser(instance.lexer('a\nb'))).toBe('<p>a<br>b</p>\n')
    } finally {
      editor.destroy()
    }
  })

  it('uses an explicitly supplied Marked object or callable parser directly', () => {
    for (const injected of [new Marked(), new MarkdownManager().instance]) {
      const manager = new MarkdownManager({
        marked: injected,
        markedOptions: { breaks: true },
        extensions: withoutTaskList,
      })

      expect(manager.instance).toBe(injected)
      expect(injected.defaults.breaks).toBe(true)
    }

    expect(new MarkdownManager({ marked, extensions: [] }).instance).toBe(marked)
  })
})
