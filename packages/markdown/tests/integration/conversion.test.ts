import type { Extension } from '@tiptap/core'
import { Blockquote } from '@tiptap/extension-blockquote'
import { Bold } from '@tiptap/extension-bold'
import { Code } from '@tiptap/extension-code'
import { CodeBlock } from '@tiptap/extension-code-block'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Heading } from '@tiptap/extension-heading'
import { Italic } from '@tiptap/extension-italic'
import { Link } from '@tiptap/extension-link'
import { BulletList, ListItem, OrderedList, TaskItem, TaskList } from '@tiptap/extension-list'
import { Mention } from '@tiptap/extension-mention'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { Youtube } from '@tiptap/extension-youtube'
import { MarkdownManager } from '@tiptap/markdown'
import { describe, expect, it } from 'vite-plus/test'

import * as conversionfiles from '../fixtures/markdown/index.js'

describe('Markdown Conversion Tests', () => {
  const extensions = [
    Document,
    Paragraph,
    Text,
    Bold,
    Italic,
    Code,
    Link,
    Heading,
    HardBreak,
    CodeBlock,
    Blockquote,
    BulletList,
    OrderedList,
    ListItem,
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    Mention.configure({
      HTMLAttributes: {
        class: 'mention',
      },
      suggestion: undefined,
    }),
    Youtube.configure({
      HTMLAttributes: {
        class: 'youtube-video',
      },
    }),
  ]

  const conversionExtensions: Extension[] = []

  Object.values(conversionfiles).forEach((file: any) => {
    if (!file?.extensions) {
      return
    }

    conversionExtensions.push(...file.extensions)
  })

  const markdownManager = new MarkdownManager({
    extensions: [...extensions, ...conversionExtensions],
  })

  describe('convert simple taskList from and to markdown', () => {
    const simpleMarkdown = `
- [ ] Task 1
- [x] Task 2
- [ ] Task 3
`.trim()

    const simpleJSON = {
      type: 'doc',
      content: [
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Task 1' }],
                },
              ],
            },
            {
              type: 'taskItem',
              attrs: { checked: true },
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Task 2' }],
                },
              ],
            },
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Task 3' }],
                },
              ],
            },
          ],
        },
      ],
    }

    it('should convert simple markdown to expected JSON structure', () => {
      const json = markdownManager.parse(simpleMarkdown)
      expect(json).toEqual(simpleJSON)
    })

    it('should convert simple JSON structure back to expected markdown', () => {
      const md = markdownManager.serialize(simpleJSON)
      expect(md.trim()).toBe(simpleMarkdown.trim())
    })
  })

  describe('convert taskList with leading paragraph from and to markdown', () => {
    const markdownWithLeadingParagraph = `Leading paragraph

- [ ] Task`

    const expectedJSON = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Leading paragraph' }],
        },
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Task' }],
                },
              ],
            },
          ],
        },
      ],
    }

    it('should convert markdown with leading paragraph to expected JSON structure', () => {
      const json = markdownManager.parse(markdownWithLeadingParagraph)
      expect(json).to.deep.equal(expectedJSON)
    })

    it('should convert JSON structure back to expected markdown', () => {
      const md = markdownManager.serialize(expectedJSON)
      expect(md).to.equal(markdownWithLeadingParagraph)
    })
  })

  Object.values(conversionfiles).forEach(file => {
    describe(`convert ${file.name} from and to markdown`, () => {
      it(`should convert ${file.name} markdown to expected JSON structure`, () => {
        const json = markdownManager.parse(file.expectedInput)

        const normalizedActual = JSON.parse(JSON.stringify(json))
        const normalizedExpected = JSON.parse(JSON.stringify(file.expectedOutput))

        expect(normalizedActual).toEqual(normalizedExpected)
      })

      it(`should convert ${file.name} JSON structure back to expected markdown`, () => {
        const md = markdownManager.serialize(file.expectedOutput)
        expect(md.trim()).toBe(file.expectedInput.trim())
      })
    })
  })

  describe('multiple empty paragraphs', () => {
    // The first top-level empty paragraph stays empty markdown spacing.
    // Additional consecutive empty paragraphs are preserved with &nbsp; markers.
    it('should preserve two empty paragraphs with blank spacing plus one &nbsp; marker when converting to markdown', () => {
      const json = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Line1' }],
          },
          {
            type: 'paragraph',
            content: [],
          },
          {
            type: 'paragraph',
            content: [],
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Line2' }],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)

      expect(markdown).toBe('Line1\n\n\n\n&nbsp;\n\nLine2')
    })

    it('should parse markdown with one preserved blank paragraph back correctly', () => {
      const markdown = 'Line1\n\n&nbsp;\n\nLine2'
      const json = markdownManager.parse(markdown)
      const content = json.content!

      expect(content).toHaveLength(3)
      expect(content[0].type).toBe('paragraph')
      expect(content[0].content![0].text).toBe('Line1')
      expect(content[1].type).toBe('paragraph')
      expect(content[1].content).toEqual([])
      expect(content[2].type).toBe('paragraph')
      expect(content[2].content![0].text).toBe('Line2')
    })

    it('should reserialize parsed empty paragraphs using blank spacing plus preserved markers', () => {
      const json = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Line1' }],
          },
          {
            type: 'paragraph',
            content: [],
          },
          {
            type: 'paragraph',
            content: [],
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Line2' }],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)
      const parsed = markdownManager.parse(markdown)
      const content = parsed.content!

      expect(content).toHaveLength(4)
      expect(content[1].content).toEqual([])
      expect(content[2].content).toEqual([])

      const remarked = markdownManager.serialize(parsed)
      expect(remarked).toBe(markdown)
    })

    it('should roundtrip five consecutive empty paragraphs without losing one', () => {
      const json = {
        type: 'doc',
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'Line1' }] },
          { type: 'paragraph', content: [] },
          { type: 'paragraph', content: [] },
          { type: 'paragraph', content: [] },
          { type: 'paragraph', content: [] },
          { type: 'paragraph', content: [] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Line2' }] },
        ],
      }

      const markdown = markdownManager.serialize(json)
      const parsed = markdownManager.parse(markdown)
      const content = parsed.content!

      expect(markdown).toBe('Line1\n\n\n\n&nbsp;\n\n&nbsp;\n\n&nbsp;\n\n&nbsp;\n\nLine2')
      expect(content).toHaveLength(7)
      expect(
        content.slice(1, 6).every(node => node.type === 'paragraph' && node.content?.length === 0),
      ).toBe(true)
    })

    it('should handle empty paragraphs without content field (real editor output)', () => {
      // Real editor output may omit the content field for empty paragraphs
      const json = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Line1' }],
          },
          {
            type: 'paragraph',
            // No content field - this is what the real editor might output
          },
          {
            type: 'paragraph',
            // No content field
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Line2' }],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)

      expect(markdown).toBe('Line1\n\n\n\n&nbsp;\n\nLine2')
    })

    it('should parse literal NBSP character (\\u00A0) as empty paragraph', () => {
      // Some markdown parsers may convert &nbsp; entity to the literal NBSP character
      const markdown = 'Line1\n\n\u00A0\n\nLine2'
      const json = markdownManager.parse(markdown)
      const content = json.content!

      expect(content).toHaveLength(3)
      expect(content[0].type).toBe('paragraph')
      expect(content[0].content![0].text).toBe('Line1')
      expect(content[1].type).toBe('paragraph')
      expect(content[1].content).toEqual([])
      expect(content[2].type).toBe('paragraph')
      expect(content[2].content![0].text).toBe('Line2')

      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('Line1\n\n\n\nLine2')
    })
  })

  describe('tilde fenced code blocks', () => {
    const codeBlockJSON = {
      type: 'doc',
      content: [
        {
          type: 'codeBlock',
          attrs: { language: null },
          content: [{ type: 'text', text: 'code block' }],
        },
      ],
    }

    const codeBlockWithLangJSON = {
      type: 'doc',
      content: [
        {
          type: 'codeBlock',
          attrs: { language: 'js' },
          content: [{ type: 'text', text: 'console.log("hello")' }],
        },
      ],
    }

    it('should parse tilde fenced code blocks', () => {
      const markdown = '~~~\ncode block\n~~~'
      const json = markdownManager.parse(markdown)
      expect(json).toEqual(codeBlockJSON)
    })

    it('should parse tilde fenced code blocks with language', () => {
      const markdown = '~~~js\nconsole.log("hello")\n~~~'
      const json = markdownManager.parse(markdown)
      expect(json).toEqual(codeBlockWithLangJSON)
    })

    it('should parse backtick fenced code blocks', () => {
      const markdown = '```\ncode block\n```'
      const json = markdownManager.parse(markdown)
      expect(json).toEqual(codeBlockJSON)
    })

    it('should parse backtick fenced code blocks with language', () => {
      const markdown = '```js\nconsole.log("hello")\n```'
      const json = markdownManager.parse(markdown)
      expect(json).toEqual(codeBlockWithLangJSON)
    })

    it('should produce the same result for tilde and backtick fenced code blocks', () => {
      const tildeMarkdown = '~~~\ncode block\n~~~'
      const backtickMarkdown = '```\ncode block\n```'
      const tildeJSON = markdownManager.parse(tildeMarkdown)
      const backtickJSON = markdownManager.parse(backtickMarkdown)
      expect(tildeJSON).toEqual(backtickJSON)
    })
  })

  describe('HTML character escaping', () => {
    it('should decode &lt; and &gt; entities to literal < and > when parsing', () => {
      const markdown = 'foo &lt;bar&gt; baz'
      const json = markdownManager.parse(markdown)

      expect(json.content).toHaveLength(1)
      expect(json.content[0].type).toBe('paragraph')
      expect(json.content[0].content).toHaveLength(1)
      expect(json.content[0].content[0].text).toBe('foo <bar> baz')
    })

    it('should decode &amp; entity to literal & when parsing', () => {
      const markdown = 'foo &amp; bar'
      const json = markdownManager.parse(markdown)

      expect(json.content[0].content[0].text).toBe('foo & bar')
    })

    it('should encode < and > back to entities when serializing', () => {
      const json = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'foo <bar> baz' }],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)
      expect(markdown).toBe('foo &lt;bar&gt; baz')
    })

    it('should encode & back to &amp; when serializing', () => {
      const json = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'foo & bar' }],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)
      expect(markdown).toBe('foo &amp; bar')
    })

    it('should roundtrip &lt;bar&gt; correctly', () => {
      const markdown = 'foo &lt;bar&gt; baz'
      const json = markdownManager.parse(markdown)

      // Editor should show literal <bar>
      expect(json.content[0].content[0].text).toBe('foo <bar> baz')

      // Serialize back should produce the entity form
      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('foo &lt;bar&gt; baz')
    })

    it('should roundtrip &amp; correctly', () => {
      const markdown = 'foo &amp; bar'
      const json = markdownManager.parse(markdown)
      expect(json.content[0].content[0].text).toBe('foo & bar')

      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('foo &amp; bar')
    })

    it('should decode &quot; entity to literal " when parsing', () => {
      const markdown = 'foo &quot;bar&quot; baz'
      const json = markdownManager.parse(markdown)

      expect(json.content[0].content[0].text).toBe('foo "bar" baz')
    })

    it('should not encode " when serializing (quotes are valid markdown)', () => {
      const json = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'foo "bar" baz' }],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)
      expect(markdown).toBe('foo "bar" baz')
    })

    it('should decode &quot; when parsing but serialize as literal "', () => {
      const markdown = 'foo &quot;bar&quot; baz'
      const json = markdownManager.parse(markdown)
      expect(json.content[0].content[0].text).toBe('foo "bar" baz')

      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('foo "bar" baz')
    })

    it('should not encode entities inside code blocks', () => {
      const json = {
        type: 'doc',
        content: [
          {
            type: 'codeBlock',
            attrs: { language: null },
            content: [{ type: 'text', text: 'foo <bar> & baz' }],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)
      expect(markdown).toBe('```\nfoo <bar> & baz\n```')
    })

    it('should not encode entities inside inline code marks', () => {
      const json = {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: '<tag>',
                marks: [{ type: 'code' }],
              },
            ],
          },
        ],
      }

      const markdown = markdownManager.serialize(json)
      expect(markdown).toBe('`<tag>`')
    })

    it('should handle doubly-encoded entities correctly', () => {
      // &amp;lt; should decode to &lt; (not to <)
      const markdown = 'foo &amp;lt; bar'
      const json = markdownManager.parse(markdown)
      expect(json.content[0].content[0].text).toBe('foo &lt; bar')

      // Serializing should re-encode the & in &lt;
      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('foo &amp;lt; bar')
    })

    it('should decode decimal numeric entities like &#39; when parsing', () => {
      const markdown = 'it&#39;s a test'
      const json = markdownManager.parse(markdown)

      expect(json.content[0].content[0].text).toBe("it's a test")
    })

    it('should decode hex numeric entities like &#x27; when parsing', () => {
      const markdown = 'it&#x27;s a test'
      const json = markdownManager.parse(markdown)

      expect(json.content[0].content[0].text).toBe("it's a test")
    })

    it('should preserve &nbsp; empty paragraph behavior', () => {
      const markdown = 'Line1\n\n&nbsp;\n\nLine2'
      const json = markdownManager.parse(markdown)

      // Empty paragraph check should still work
      expect(json.content).toHaveLength(3)
      expect(json.content[1].type).toBe('paragraph')
      expect(json.content[1].content).toEqual([])

      // A single empty paragraph between content paragraphs uses blank-line
      // spacing (the first empty paragraph doesn't need an &nbsp; marker).
      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('Line1\n\n\n\nLine2')
    })

    it('should roundtrip literal &amp;nbsp; without it being treated as an empty paragraph marker', () => {
      // A user writing &amp;nbsp; in markdown intends for the text "&nbsp;" to display.
      // decodeHtmlEntities decodes &amp; → &, producing text content "&nbsp;".
      // On serialization, encodeHtmlEntities re-encodes & → &amp;, restoring &amp;nbsp;.
      // The intermediate "&nbsp;" text must NOT be confused with the empty-paragraph marker.
      const markdown = 'before &amp;nbsp; after'
      const json = markdownManager.parse(markdown)

      expect(json.content).toHaveLength(1)
      expect(json.content[0].type).toBe('paragraph')
      expect(json.content[0].content[0].text).toBe('before &nbsp; after')

      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('before &amp;nbsp; after')
    })

    it('should preserve a standalone literal &amp;nbsp; paragraph as text', () => {
      const markdown = '&amp;nbsp;'
      const json = markdownManager.parse(markdown)
      const content = json.content!

      expect(content).toHaveLength(1)
      expect(content[0].type).toBe('paragraph')
      expect(content[0].content).toEqual([{ type: 'text', text: '&nbsp;' }])

      const serialized = markdownManager.serialize(json)
      expect(serialized).toBe('&amp;nbsp;')
    })
  })

  describe('markdown escape character handling', () => {
    const paragraph = (text: string) => ({
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    })

    const listItem = (text: string) => ({
      type: 'doc',
      content: [
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
            },
          ],
        },
      ],
    })

    const blockquote = (text: string) => ({
      type: 'doc',
      content: [
        {
          type: 'blockquote',
          content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
        },
      ],
    })

    describe('parsing: escape tokens in markdown → text nodes', () => {
      it('should parse a backslash-escaped asterisk as a literal asterisk', () => {
        const json = markdownManager.parse('\\*text\\*')

        expect(json.content).toHaveLength(1)
        expect(json.content[0].type).toBe('paragraph')
        expect(json.content[0].content).toHaveLength(1)
        expect(json.content[0].content[0]).toEqual({ type: 'text', text: '*text*' })
      })

      it('should parse a backslash-escaped underscore as a literal underscore', () => {
        const json = markdownManager.parse('\\_text\\_')

        expect(json.content[0].content[0]).toEqual({ type: 'text', text: '_text_' })
      })

      it('should parse a backslash-escaped backtick as a literal backtick', () => {
        const json = markdownManager.parse('\\`')

        expect(json.content[0].content[0]).toEqual({ type: 'text', text: '`' })
      })

      it('should parse a double-backslash as a literal backslash', () => {
        const json = markdownManager.parse('\\\\')

        expect(json.content[0].content[0]).toEqual({ type: 'text', text: '\\' })
      })

      it('should parse escaped double-asterisks as literal double-asterisks', () => {
        const json = markdownManager.parse('\\*\\*bold\\*\\*')

        expect(json.content[0].content[0]).toEqual({ type: 'text', text: '**bold**' })
      })

      it('should parse a backslash-escaped tilde as a literal tilde', () => {
        const json = markdownManager.parse('\\~text\\~')

        expect(json.content[0].content[0]).toEqual({ type: 'text', text: '~text~' })
      })

      it('should parse escaped brackets as literal brackets', () => {
        const json = markdownManager.parse('\\[link\\]')

        expect(json.content[0].content[0]).toEqual({ type: 'text', text: '[link]' })
      })
    })

    describe('parsing: mixed escape tokens and real formatting', () => {
      it('should preserve real italic marks alongside escaped asterisks', () => {
        const json = markdownManager.parse('\\*escaped\\* and *real*')

        expect(json.content).toHaveLength(1)
        const content = json.content[0].content!
        expect(content).toHaveLength(2)
        // The unmarked escaped text gets merged into a single node
        expect(content[0].type).toBe('text')
        expect(content[0].text).toBe('*escaped* and ')
        // The real italic is still separate
        expect(content[1]).toEqual({
          type: 'text',
          text: 'real',
          marks: [{ type: 'italic' }],
        })
      })
    })

    describe('serializing: text with special chars → backslash-escaped markdown', () => {
      it('should escape asterisks in text nodes', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '*literal*' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('\\*literal\\*')
      })

      it('should escape underscores in text nodes', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '_underscore_' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('\\_underscore\\_')
      })

      it('should escape backticks in text nodes', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '`code`' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('\\`code\\`')
      })

      it('should escape backslashes in text nodes', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '\\' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('\\\\')
      })

      it('should escape brackets in text nodes', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '[bracket]' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('\\[bracket\\]')
      })

      it('should escape tildes in text nodes', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '~strike~' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('\\~strike\\~')
      })
    })

    describe('round-trip: parse → serialize → parse stability', () => {
      it('should round-trip a simple escaped asterisk string', () => {
        const input = '\\*hello\\*'
        const json = markdownManager.parse(input)
        const md = markdownManager.serialize(json)
        const json2 = markdownManager.parse(md)

        expect(json2.content[0].content[0].text).toBe('*hello*')
      })

      it('should round-trip JSON with literal asterisk through serialize → parse', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '*literal*' }],
            },
          ],
        }

        const md = markdownManager.serialize(input)
        const parsed = markdownManager.parse(md)

        expect(parsed.content[0].content[0].text).toBe('*literal*')
      })

      it('should round-trip a double-backslash', () => {
        const input = '\\\\\\\\'
        const json = markdownManager.parse(input)
        const md = markdownManager.serialize(json)
        const json2 = markdownManager.parse(md)

        expect(json2.content[0].content[0].text).toBe('\\\\')
      })
    })

    describe('serializing: leading block syntax → backslash-escaped markdown', () => {
      it('should escape a leading heading marker', () => {
        expect(markdownManager.serialize(paragraph('# not a heading'))).toBe('\\# not a heading')
      })

      it('should escape a leading multi-level heading marker', () => {
        expect(markdownManager.serialize(paragraph('## not a heading'))).toBe('\\## not a heading')
      })

      it('should escape a leading bullet-list marker', () => {
        expect(markdownManager.serialize(paragraph('- not a list'))).toBe('\\- not a list')
        expect(markdownManager.serialize(paragraph('+ not a list'))).toBe('\\+ not a list')
      })

      it('should escape a leading ordered-list marker', () => {
        expect(markdownManager.serialize(paragraph('1. not a list'))).toBe('1\\. not a list')
        expect(markdownManager.serialize(paragraph('1) not a list'))).toBe('1\\) not a list')
      })

      it('should escape a thematic-break line', () => {
        expect(markdownManager.serialize(paragraph('---'))).toBe('\\---')
      })

      it('should not escape a block marker in the middle of a line', () => {
        expect(markdownManager.serialize(paragraph('a # b'))).toBe('a # b')
      })

      it('should not escape a heading marker without a following space', () => {
        expect(markdownManager.serialize(paragraph('#tag'))).toBe('#tag')
      })

      it('should escape a setext heading underline on a later line', () => {
        expect(markdownManager.serialize(paragraph('Title\n---'))).toBe('Title\n\\---')
        expect(markdownManager.serialize(paragraph('Title\n==='))).toBe('Title\n\\===')
      })

      it('should escape a two-dash underline (invalid as a thematic break, valid as setext)', () => {
        expect(markdownManager.serialize(paragraph('Title\n--'))).toBe('Title\n\\--')
      })

      it('should escape a table delimiter row, which is what turns the line above into a table', () => {
        expect(markdownManager.serialize(paragraph('| a | b |\n| - | - |'))).toBe(
          '| a | b |\n| \\- | - |',
        )
        expect(markdownManager.serialize(paragraph('a | b\n--- | ---'))).toBe('a | b\n\\--- | ---')
      })

      it('should not escape a table row without a delimiter row under it', () => {
        expect(markdownManager.serialize(paragraph('a\n| b | c |'))).toBe('a\n| b | c |')
      })

      it('should not escape an underline on the first line, where nothing is above it', () => {
        expect(markdownManager.serialize(paragraph('==='))).toBe('===')
        expect(markdownManager.serialize(paragraph('--'))).toBe('--')
      })

      it('should escape a block marker indented up to three spaces', () => {
        expect(markdownManager.serialize(paragraph('  # not a heading'))).toBe(
          '  \\# not a heading',
        )
      })

      it('should escape a leading block marker after a hard break', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Title' },
                { type: 'hardBreak' },
                { type: 'text', text: '# not a heading' },
              ],
            },
          ],
        }

        expect(markdownManager.serialize(input)).toBe('Title  \n\\# not a heading')
      })

      it('should escape an underline after a hard break', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Title' },
                { type: 'hardBreak' },
                { type: 'text', text: '===' },
              ],
            },
          ],
        }

        expect(markdownManager.serialize(input)).toBe('Title  \n\\===')
      })

      it('should escape a leading block marker when the node before it renders nothing', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: '' },
                { type: 'text', text: '# not a heading' },
              ],
            },
          ],
        }

        expect(markdownManager.serialize(input)).toBe('\\# not a heading')
      })

      it('should escape a block marker after a newline inside a later text node', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'text' },
                { type: 'text', text: 'bold', marks: [{ type: 'bold' }] },
                { type: 'text', text: '\n# not a heading' },
              ],
            },
          ],
        }

        expect(markdownManager.serialize(input)).toBe('text**bold**\n\\# not a heading')
      })

      it('should not escape the first line of a text node that starts mid-line', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'a', marks: [{ type: 'bold' }] },
                { type: 'text', text: '# b' },
              ],
            },
          ],
        }

        expect(markdownManager.serialize(input)).toBe('**a**# b')
      })

      it('should escape a block marker after a newline inside bold text', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Title\n# not a heading', marks: [{ type: 'bold' }] },
              ],
            },
          ],
        }

        expect(markdownManager.serialize(input)).toBe('**Title\n\\# not a heading**')
      })

      it('should not escape a block marker after a newline inside inline code', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Title\n# not a heading', marks: [{ type: 'code' }] },
              ],
            },
          ],
        }

        expect(markdownManager.serialize(input)).toBe('`Title\n# not a heading`')
      })

      it('should escape a leading block marker inside a list item', () => {
        expect(markdownManager.serialize(listItem('# not a heading'))).toBe('- \\# not a heading')
        expect(markdownManager.serialize(listItem('- not a list'))).toBe('- \\- not a list')
      })

      it('should escape a leading block marker inside a blockquote', () => {
        expect(markdownManager.serialize(blockquote('# not a heading'))).toBe('> \\# not a heading')
      })

      it('should not escape an ordered-list marker inside a list item, where it stays text', () => {
        expect(markdownManager.serialize(listItem('123.'))).toBe('- 123.')
        expect(markdownManager.serialize(listItem('1. not a list'))).toBe('- 1. not a list')
      })
    })

    describe('round-trip: leading block syntax stays a paragraph', () => {
      const roundTripType = (input: string) => {
        const md = markdownManager.serialize(markdownManager.parse(input))
        return markdownManager.parse(md).content[0].type
      }

      const roundTrip = (json: any) => markdownManager.parse(markdownManager.serialize(json))

      it('should keep escaped block syntax as a paragraph after round-trip', () => {
        expect(roundTripType('\\# not a heading')).toBe('paragraph')
        expect(roundTripType('1\\. not a list')).toBe('paragraph')
        expect(roundTripType('\\- not a list')).toBe('paragraph')
        expect(roundTripType('\\+ not a list')).toBe('paragraph')
        expect(roundTripType('\\---')).toBe('paragraph')
      })

      it('should keep a thematic break as text after round-trip', () => {
        expect(roundTrip(paragraph('---'))).toEqual(paragraph('---'))
      })

      it('should keep a table as text after round-trip', () => {
        expect(roundTrip(paragraph('| a | b |\n| - | - |'))).toEqual(
          paragraph('| a | b |\n| - | - |'),
        )
        expect(roundTrip(paragraph('a | b\n--- | ---'))).toEqual(paragraph('a | b\n--- | ---'))
      })

      it('should keep a block marker after a mark and a newline as text after round-trip', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'text' },
                { type: 'text', text: 'bold', marks: [{ type: 'bold' }] },
                { type: 'text', text: '\n# not a heading' },
              ],
            },
          ],
        }

        expect(roundTrip(input)).toEqual(input)
      })

      it('should keep an underline after a hard break as text after round-trip', () => {
        const afterHardBreak = (text: string) => ({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Title' },
                { type: 'hardBreak' },
                { type: 'text', text },
              ],
            },
          ],
        })

        expect(roundTrip(afterHardBreak('==='))).toEqual(afterHardBreak('==='))
        expect(roundTrip(afterHardBreak('--'))).toEqual(afterHardBreak('--'))
      })

      it('should keep a block marker after a newline in bold text as text after round-trip', () => {
        const input = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'Title\n# not a heading', marks: [{ type: 'bold' }] },
              ],
            },
          ],
        }

        expect(roundTrip(input)).toEqual(input)
      })

      it('should keep block syntax in a list item as text after round-trip', () => {
        expect(roundTrip(listItem('# not a heading'))).toEqual(listItem('# not a heading'))
        expect(roundTrip(listItem('- not a list'))).toEqual(listItem('- not a list'))
        expect(roundTrip(listItem('123.'))).toEqual(listItem('123.'))
      })

      it('should keep block syntax in a blockquote as text after round-trip', () => {
        expect(roundTrip(blockquote('# not a heading'))).toEqual(blockquote('# not a heading'))
        expect(roundTrip(blockquote('1. not a list'))).toEqual(blockquote('1. not a list'))
      })
    })

    describe('edge cases: code blocks and nested syntax', () => {
      it('should NOT backslash-escape inside inline code marks (parsing)', () => {
        const json = markdownManager.parse('`\\*not italic\\*`')

        expect(json.content[0].content[0]).toEqual({
          type: 'text',
          text: '\\*not italic\\*',
          marks: [{ type: 'code' }],
        })
      })

      it('should NOT backslash-escape inside code blocks when serializing', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'codeBlock',
              attrs: { language: null },
              content: [{ type: 'text', text: '*not bold*' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('```\n*not bold*\n```')
      })

      it('should use a fence longer than any backtick run in a code block', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'codeBlock',
              attrs: { language: 'md' },
              content: [{ type: 'text', text: '```js\nconst a = 1\n```' }],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)

        expect(markdown).toBe('````md\n```js\nconst a = 1\n```\n````')
        expect(markdownManager.parse(markdown).content[0]).toEqual(json.content[0])
      })

      it('should NOT backslash-escape inside inline code marks when serializing', () => {
        const json = {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: '*not bold*',
                  marks: [{ type: 'code' }],
                },
              ],
            },
          ],
        }

        const markdown = markdownManager.serialize(json)
        expect(markdown).toBe('`*not bold*`')
      })
    })

    describe('Heading levels in markdown parsing', () => {
      it('should parse heading as paragraph if level is not configured in levels', () => {
        const customManager = new MarkdownManager({
          extensions: [
            Document,
            Paragraph,
            Text,
            Heading.configure({
              levels: [1, 2, 3, 4],
            }),
          ],
        })

        const parsedAllowed = customManager.parse('### Allowed Heading')
        expect(parsedAllowed.content[0]).toEqual({
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: 'Allowed Heading' }],
        })

        const parsedDisallowed = customManager.parse('##### Disallowed Heading')
        expect(parsedDisallowed.content[0]).toEqual({
          type: 'paragraph',
          content: [{ type: 'text', text: 'Disallowed Heading' }],
        })
      })
    })
  })
})
