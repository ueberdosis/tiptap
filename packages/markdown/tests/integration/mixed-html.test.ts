/**
 * @vitest-environment happy-dom
 */

import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Heading } from '@tiptap/extension-heading'
import { Italic } from '@tiptap/extension-italic'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { Markdown, MarkdownManager } from '@tiptap/markdown'
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { Editor } from '@tiptap/core'
import { Bold } from '@tiptap/extension-bold'
import { Underline } from '@tiptap/extension-underline'
import { Code } from '@tiptap/extension-code'

describe('MarkdownManager Mixed Markdown + HTML', () => {
  let manager: MarkdownManager
  const basicExtensions = [Document, Paragraph, Text, Heading, Italic, HardBreak]

  beforeEach(() => {
    manager = new MarkdownManager({ extensions: basicExtensions })
  })

  it('parses heading with inline HTML <em> as italic', () => {
    const md = '## hello <em>world</em>'
    const doc = manager.parse(md)

    expect(doc.type).toBe('doc')
    expect(Array.isArray(doc.content)).toBe(true)
    const heading = doc.content![0]
    expect(heading.type).toBe('heading')
    // Find the text node that contains 'world'
    const textNodes = heading.content!.flatMap((n: any) =>
      n.type === 'text' ? [n] : n.content || [],
    )
    const worldNode = textNodes.find((n: any) => n.text && n.text.includes('world'))
    // Use a function-call assertion to avoid the "no-unused-expressions" lint error
    expect(worldNode).not.toBe(undefined)
    // The italic mark should be present
    expect(Array.isArray(worldNode!.marks)).toBe(true)
    const hasItalic = worldNode!.marks.some((m: any) => m.type === 'italic')
    expect(hasItalic).toBe(true)
  })

  it('parses standalone inline HTML <em>world</em> as italic', () => {
    const md = '<em>world</em>'
    const doc = manager.parse(md)

    expect(doc.type).toBe('doc')
    // Inline HTML typically produces a paragraph wrapper
    const paragraph = doc.content![0]
    expect(paragraph.type).toBe('paragraph')
    const textNode = paragraph.content![0]
    expect(textNode.text).toBe('world')
    expect(Array.isArray(textNode.marks)).toBe(true)
    const hasItalic = (textNode.marks || []).some((m: any) => m.type === 'italic')
    expect(hasItalic).toBe(true)
  })

  it('parses markdown italic next to HTML italic correctly', () => {
    const md = '*a* <em>b</em> *c*'
    const doc = manager.parse(md)

    expect(doc.type).toBe('doc')
    const para = doc.content![0]
    expect(para.type).toBe('paragraph')

    // Collect texts and their mark states
    const runs = para.content!.map((n: any) => ({ text: n.text, marks: n.marks || [] }))
    // Expect there to be runs containing a, b, c
    const texts = runs.map(r => (r.text || '').trim())
    expect(texts).toContain('a')
    expect(texts).toContain('b')
    expect(texts).toContain('c')
    ;['a', 'b', 'c'].forEach(letter => {
      const node = runs.find(r => (r.text || '').trim() === letter)
      expect(node).not.toBe(undefined)
      const hasItalic = ((node as any).marks || []).some((m: any) => m.type === 'italic')
      expect(hasItalic).toBe(true)
    })
  })

  it('parses an unclosed inline HTML tag without nesting a paragraph', () => {
    const md = '<b>123'
    const doc = manager.parse(md)

    expect(doc.content).toEqual([{ type: 'paragraph', content: [{ type: 'text', text: '123' }] }])
  })

  it('parses an unclosed inline HTML tag and keeps the surrounding text', () => {
    const md = 'a <b> b'
    const doc = manager.parse(md)

    // The dropped tag leaves both of the spaces around it.
    expect(doc.content).toEqual([{ type: 'paragraph', content: [{ type: 'text', text: 'a  b' }] }])
  })

  it('parses an empty inline HTML element without nesting a paragraph', () => {
    const md = 'a <span></span> b'
    const doc = manager.parse(md)

    expect(doc.content).toEqual([{ type: 'paragraph', content: [{ type: 'text', text: 'a  b' }] }])
  })

  it('parses inline HTML for a block element as its inline content', () => {
    const md = 'a <h1>title</h1> b'
    const doc = manager.parse(md)

    expect(doc.content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'a title b' }] },
    ])
  })

  it('parses inline HTML for an inline node and keeps the node', () => {
    const md = 'a <br> b'
    const doc = manager.parse(md)

    expect(doc.content).toEqual([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'a ' },
          { type: 'hardBreak' },
          { type: 'text', text: ' b' },
        ],
      },
    ])
  })
})

describe('Underline Markdown', () => {
  const extensions = [Document, Paragraph, Text, Bold, Underline]
  const manager = new MarkdownManager({ extensions })

  it.each(['`</u>`', '``a ` </u> b``'])(
    'preserves a literal closing underline tag inside %s',
    codeSpan => {
      const codeManager = new MarkdownManager({ extensions: [...extensions, Code] })
      const markdown = `<u>before ${codeSpan} after</u>`
      const doc = codeManager.parse(markdown)

      expect(doc.content?.[0].content).toEqual([
        { type: 'text', text: 'before ', marks: [{ type: 'underline' }] },
        {
          type: 'text',
          text: codeSpan === '`</u>`' ? '</u>' : 'a ` </u> b',
          marks: [{ type: 'code' }, { type: 'underline' }],
        },
        { type: 'text', text: ' after', marks: [{ type: 'underline' }] },
      ])
      expect(codeManager.serialize(doc)).toBe(markdown)
      expect(codeManager.parse(codeManager.serialize(doc))).toEqual(doc)
    },
  )

  it('exports underline commands as inline HTML and imports them again', () => {
    const editor = new Editor({
      extensions: [...extensions, Markdown],
      content: '<p>hello</p>',
    })

    try {
      editor.commands.selectAll()
      editor.commands.setUnderline()

      expect(editor.getMarkdown()).toBe('<u>hello</u>')

      editor.commands.setContent(editor.getMarkdown(), { contentType: 'markdown' })

      expect(editor.getHTML()).toBe('<p><u>hello</u></p>')
    } finally {
      editor.destroy()
    }
  })

  it.each(['c++ is a good language, and c++ is nice.', '++plain text++'])(
    'preserves literal plus signs in %s',
    text => {
      const doc = {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
      }

      expect(manager.parse(text)).toEqual(doc)
      expect(manager.parse(manager.serialize(doc))).toEqual(doc)
    },
  )

  it.each(['<u>hello</u>', 'before <u>hello</u> after', '**before <u>hello</u>**'])(
    'preserves underline when round-tripping %s',
    markdown => {
      const doc = manager.parse(markdown)

      expect(doc.content?.[0].content).toContainEqual({
        type: 'text',
        text: 'hello',
        marks: markdown.startsWith('**')
          ? [{ type: 'underline' }, { type: 'bold' }]
          : [{ type: 'underline' }],
      })
      expect(manager.serialize(doc)).toBe(markdown)
      expect(manager.parse(manager.serialize(doc))).toEqual(doc)
    },
  )

  it('parses markdown emphasis inside inline HTML spans and preserves outer HTML marks', () => {
    const mdManager = new MarkdownManager({
      extensions: [Document, Paragraph, Text, Bold, Italic],
    })

    const spanDoc = mdManager.parse('<span>a **b** c</span>')
    expect(spanDoc.content).toEqual([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'a ' },
          { type: 'text', text: 'b', marks: [{ type: 'bold' }] },
          { type: 'text', text: ' c' },
        ],
      },
    ])

    const emDoc = mdManager.parse('<em>a **b** c</em>')
    expect(emDoc.content).toEqual([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'a ', marks: [{ type: 'italic' }] },
          { type: 'text', text: 'b', marks: [{ type: 'bold' }, { type: 'italic' }] },
          { type: 'text', text: ' c', marks: [{ type: 'italic' }] },
        ],
      },
    ])
  })
})
