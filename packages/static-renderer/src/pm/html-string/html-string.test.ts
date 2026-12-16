import {
  extensions as coreExtensions,
  DocumentExtension,
  ParagraphExtension,
  TextExtension,
} from '@tiptap/core'
import Audio from '@tiptap/extension-audio'
import Bold from '@tiptap/extension-bold'
import CodeBlock from '@tiptap/extension-code-block'
import Heading from '@tiptap/extension-heading'
import Link from '@tiptap/extension-link'
import { generateTocIds, TableOfContents } from '@tiptap/extension-table-of-contents'
import { TextStyleKit } from '@tiptap/extension-text-style'
import { Underline } from '@tiptap/extension-underline'
import { generateUniqueIds, UniqueID } from '@tiptap/extension-unique-id'
import Youtube from '@tiptap/extension-youtube'
import type { DOMOutputSpec } from '@tiptap/pm/model'
import { Mark, Node as PMNode } from '@tiptap/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import {
  serializeAttrsToHTMLString,
  serializeChildrenToHTMLString,
} from '../../json/html-string/string.js'
import { domOutputSpecToHTMLString, renderToHTMLString } from './html-string.js'

describe('static render json to string (with prosemirror)', () => {
  it('generates an HTML string from JSON without an editor instance', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Example Text',
              marks: [
                {
                  type: 'bold',
                  attrs: {},
                },
              ],
            },
          ],
        },
      ],
      attrs: {},
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Bold],
    })

    expect(html).toBe('<p><strong>Example Text</strong></p>')
  })

  it('supports custom mapping for nodes & marks', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Example Text',
              marks: [
                {
                  type: 'bold',
                  attrs: {},
                },
              ],
            },
          ],
        },
      ],
      attrs: {},
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Bold],
      options: {
        nodeMapping: {
          doc: ({ children }) => {
            return `<doc>${serializeChildrenToHTMLString(children)}</doc>`
          },
        },
        markMapping: {
          bold: ({ children }) => {
            return `<b>${serializeChildrenToHTMLString(children)}</b>`
          },
        },
      },
    })

    expect(html).toBe('<doc><p><b>Example Text</b></p></doc>')
  })

  it('escapes text node content', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: '<img src=x onerror=alert(document.cookie)> Tom & Jerry',
            },
          ],
        },
      ],
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension],
    })

    expect(html).toBe('<p>&lt;img src=x onerror=alert(document.cookie)&gt; Tom &amp; Jerry</p>')
  })

  it('escapes attribute values in the ProseMirror HTML string renderer', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Click here',
              marks: [
                {
                  type: 'link',
                  attrs: {
                    href: 'https://tiptap.dev/?q="><img src=x onerror=alert(document.cookie)>',
                    target: '_blank',
                  },
                },
              ],
            },
          ],
        },
      ],
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Link],
    })

    expect(html).toContain(
      'href="https://tiptap.dev/?q=&quot;&gt;&lt;img src=x onerror=alert(document.cookie)&gt;"',
    )
  })

  it('escapes string DOM output specs as text content', () => {
    const html = domOutputSpecToHTMLString('<img src=x onerror=alert(document.cookie)>')()

    expect(html).toBe('&lt;img src=x onerror=alert(document.cookie)&gt;')
  })

  it('supports underline and color spans', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          attrs: {
            textAlign: null,
          },
          content: [
            {
              type: 'text',
              marks: [
                {
                  type: 'textStyle',
                  attrs: {
                    backgroundColor: null,
                    color: '#ED1F1F',
                    fontFamily: null,
                    fontSize: null,
                    lineHeight: null,
                  },
                },
                {
                  type: 'underline',
                },
              ],
              text: 'Underlined',
            },
          ],
        },
      ],
      attrs: {},
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, TextStyleKit, Underline],
    })

    expect(html).toBe('<p><span style="color: #ED1F1F"><u>Underlined</u></span></p>')
  })

  it('gives access to a prosemirror node or mark instance', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Example Text',
              marks: [
                {
                  type: 'bold',
                  attrs: {},
                },
              ],
            },
          ],
        },
      ],
      attrs: {},
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Bold],
      options: {
        nodeMapping: {
          doc: ({ children, node }) => {
            expect(node.type.name).toBe('doc')
            expect(node).toBeInstanceOf(PMNode)
            return `<doc>${serializeChildrenToHTMLString(children)}</doc>`
          },
        },
        markMapping: {
          bold: ({ children, mark }) => {
            expect(mark.type.name).toBe('bold')
            expect(mark).toBeInstanceOf(Mark)
            return `<b>${serializeChildrenToHTMLString(children)}</b>`
          },
        },
      },
    })

    expect(html).toBe('<doc><p><b>Example Text</b></p></doc>')
  })

  it('renders youtube extension followed by other nodes correctly', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'youtube',
          attrs: {
            src: 'https://www.youtube.com/watch?v=3lTUAWOgoHs',
          },
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'text after youtube',
            },
          ],
        },
      ],
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Youtube],
    })

    expect(html).to.include('data-youtube-video')
    expect(html).to.include('<p>text after youtube</p>')
  })

  it('renders audio nodes with a closing tag so the next audio is not nested inside', () => {
    const json = {
      type: 'doc',
      content: [
        { type: 'audio', attrs: { src: 'https://example.com/first.mp3' } },
        { type: 'audio', attrs: { src: 'https://example.com/second.mp3' } },
      ],
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Audio],
    })

    expect(html).toBe(
      '<audio controls="true" preload="metadata" src="https://example.com/first.mp3"></audio>' +
        '<audio controls="true" preload="metadata" src="https://example.com/second.mp3"></audio>',
    )
  })

  it('renders an audio spec without attributes with a closing tag', () => {
    expect(domOutputSpecToHTMLString(['audio'])()).toBe('<audio></audio>')
  })

  it('renders multiple child specs without commas when the first child is an array', () => {
    const spec: DOMOutputSpec = ['div', ['span', 0], ['em', 0], ['strong', 0]]

    expect(domOutputSpecToHTMLString(spec)('x')).toBe(
      '<div><span>x</span><em>x</em><strong>x</strong></div>',
    )
  })

  const headingDoc = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 1 },
        content: [{ type: 'text', text: 'test' }],
      },
    ],
  }

  it.each(['ltr', 'rtl', 'auto'] as const)(
    'honors textDirection=%s via staticEditorOptions',
    direction => {
      const html = renderToHTMLString({
        content: headingDoc,
        extensions: [DocumentExtension, ParagraphExtension, TextExtension, Heading],
        staticEditorOptions: { textDirection: direction },
      })

      expect(html).toContain(`dir="${direction}"`)
    },
  )

  it('does not add a dir attribute when staticEditorOptions is unset', () => {
    const html = renderToHTMLString({
      content: headingDoc,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Heading],
    })

    expect(html).not.toContain('dir=')
  })

  it('a user-supplied TextDirection wins over staticEditorOptions.textDirection (matches Editor precedence)', () => {
    // Editor.ts prepends its `textDirection`-driven TextDirection to
    // `this.options.extensions`, so a user-supplied TextDirection — coming
    // later in the array — wins via tiptap's last-defined precedence for
    // duplicate `addGlobalAttributes`. The static renderer mirrors that.
    const html = renderToHTMLString({
      content: headingDoc,
      extensions: [
        DocumentExtension,
        ParagraphExtension,
        TextExtension,
        Heading,
        coreExtensions.TextDirection.configure({ direction: 'ltr' }),
      ],
      staticEditorOptions: { textDirection: 'rtl' },
    })

    expect(html).toContain('dir="ltr"')
    expect(html).not.toContain('dir="rtl"')
  })

  it('omits null and undefined attribute values instead of serializing them as strings', () => {
    expect(serializeAttrsToHTMLString({ class: null, id: undefined, dir: 'auto' })).toBe(
      ' dir="auto"',
    )
  })

  it('preserves false attribute values (matches ProseMirror DOMSerializer)', () => {
    expect(serializeAttrsToHTMLString({ contenteditable: false })).toBe(' contenteditable="false"')
  })

  it('does not emit class="null" for a CodeBlock without language', () => {
    const json = {
      type: 'doc',
      content: [
        {
          type: 'codeBlock',
          content: [{ type: 'text', text: 'hello' }],
        },
      ],
    }

    const html = renderToHTMLString({
      content: json,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, CodeBlock],
    })

    expect(html).toBe('<pre><code>hello</code></pre>')
  })

  it('does not emit id="null" / data-toc-id="null" for TableOfContents nodes without IDs', () => {
    const html = renderToHTMLString({
      content: headingDoc,
      extensions: [DocumentExtension, ParagraphExtension, TextExtension, Heading, TableOfContents],
    })

    expect(html).not.toContain('id="null"')
    expect(html).not.toContain('data-toc-id="null"')
  })

  it('renders UniqueID data-id attributes when JSON is pre-processed with generateUniqueIds', () => {
    const extensionsWithUid = [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Heading,
      UniqueID.configure({ types: ['heading'] }),
    ]
    const docWithIds = generateUniqueIds(headingDoc, extensionsWithUid)

    const html = renderToHTMLString({ content: docWithIds, extensions: extensionsWithUid })

    expect(html).toMatch(/data-id="[^"]+"/)
  })

  it('renders TableOfContents anchor IDs when JSON is pre-processed with generateTocIds', () => {
    const extensionsWithToc = [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Heading,
      TableOfContents.configure({ anchorTypes: ['heading'] }),
    ]
    const docWithIds = generateTocIds(headingDoc, extensionsWithToc)

    const html = renderToHTMLString({ content: docWithIds, extensions: extensionsWithToc })

    expect(html).toMatch(/\bid="[^"]+"/)
    expect(html).toMatch(/data-toc-id="[^"]+"/)
  })
})
