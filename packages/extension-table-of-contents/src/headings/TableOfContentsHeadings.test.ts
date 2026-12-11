import type { JSONContent } from '@tiptap/core'
import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import type { Node as PMNode } from '@tiptap/pm/model'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { LISTED_ATTRIBUTE, TABLE_OF_CONTENTS_NAME_ATTRIBUTE } from '../attributes.js'
import { TableOfContents } from '../tableOfContents.js'
import { getHeadingTableOfContentsName } from './getHeadingTableOfContentsName.js'
import { isHeadingListed } from './isHeadingListed.js'
import { TableOfContentsHeadings } from './TableOfContentsHeadings.js'

const heading = (
  level: number,
  text: string,
  id: string,
  attrs: Record<string, unknown> = {},
): JSONContent => ({
  type: 'heading',
  attrs: { level, id, 'data-toc-id': id, ...attrs },
  content: [{ type: 'text', text }],
})

describe('TableOfContentsHeadings', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  const createEditor = (content: JSONContent[] | string) => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, Heading, TableOfContents, TableOfContentsHeadings],
      content: typeof content === 'string' ? content : { type: 'doc', content },
    })

    return editor
  }

  const headingWithId = (instance: Editor, id: string): PMNode => {
    let found: PMNode | null = null

    instance.state.doc.descendants(node => {
      if (node.attrs['data-toc-id'] === id) {
        found = node
      }
    })

    if (!found) {
      throw new Error(`No heading with id ${id}`)
    }

    return found
  }

  describe('setHeadingListed', () => {
    it('leaves a heading out and keeps its text and level', () => {
      const instance = createEditor([heading(2, 'Methods', 'a'), heading(3, 'Sampling', 'b')])

      expect(instance.commands.setHeadingListed('a', false)).toBe(true)
      expect(isHeadingListed(headingWithId(instance, 'a'))).toBe(false)
      expect(isHeadingListed(headingWithId(instance, 'b'))).toBe(true)
      expect(headingWithId(instance, 'a').textContent).toBe('Methods')
      expect(headingWithId(instance, 'a').attrs.level).toBe(2)
    })

    it('stores nothing when a heading is put back', () => {
      const instance = createEditor([heading(2, 'Methods', 'a', { listed: false })])

      expect(instance.commands.setHeadingListed('a', true)).toBe(true)
      expect(headingWithId(instance, 'a').attrs[LISTED_ATTRIBUTE]).toBeNull()
    })

    it('returns false when nothing would change', () => {
      const instance = createEditor([heading(2, 'Methods', 'a')])

      expect(instance.can().setHeadingListed('a', true)).toBe(false)
    })

    it('returns false for an unknown or empty id', () => {
      const instance = createEditor([heading(2, 'Methods', 'a')])

      expect(instance.can().setHeadingListed('gone', false)).toBe(false)
      expect(instance.can().setHeadingListed('', false)).toBe(false)
    })
  })

  describe('setHeadingTableOfContentsName', () => {
    it('stores a name and keeps the heading text', () => {
      const instance = createEditor([heading(2, 'Methods and materials', 'a')])

      expect(instance.commands.setHeadingTableOfContentsName('a', 'Methods')).toBe(true)
      expect(getHeadingTableOfContentsName(headingWithId(instance, 'a'))).toBe('Methods')
      expect(headingWithId(instance, 'a').textContent).toBe('Methods and materials')
    })

    it('removes the name with null', () => {
      const instance = createEditor([heading(2, 'Methods', 'a', { tableOfContentsName: 'M' })])

      expect(instance.commands.setHeadingTableOfContentsName('a', null)).toBe(true)
      expect(headingWithId(instance, 'a').attrs[TABLE_OF_CONTENTS_NAME_ATTRIBUTE]).toBeNull()
    })

    it('treats an empty name as no name', () => {
      const instance = createEditor([heading(2, 'Methods', 'a', { tableOfContentsName: 'M' })])

      expect(instance.commands.setHeadingTableOfContentsName('a', '   ')).toBe(true)
      expect(getHeadingTableOfContentsName(headingWithId(instance, 'a'))).toBeUndefined()
    })

    it('treats the heading text as no name', () => {
      const instance = createEditor([heading(2, 'Methods', 'a')])

      expect(instance.can().setHeadingTableOfContentsName('a', ' Methods ')).toBe(false)
    })

    it('returns false when nothing would change', () => {
      const instance = createEditor([heading(2, 'Methods', 'a', { tableOfContentsName: 'M' })])

      expect(instance.can().setHeadingTableOfContentsName('a', 'M')).toBe(false)
      expect(instance.can().setHeadingTableOfContentsName('a', 'M ')).toBe(false)
    })

    it('returns false for an unknown or empty id', () => {
      const instance = createEditor([heading(2, 'Methods', 'a')])

      expect(instance.can().setHeadingTableOfContentsName('gone', 'M')).toBe(false)
      expect(instance.can().setHeadingTableOfContentsName('', 'M')).toBe(false)
    })
  })

  describe('HTML', () => {
    it('writes nothing for a listed heading without a name', () => {
      const instance = createEditor([heading(2, 'Methods', 'a')])

      expect(instance.getHTML()).not.toContain('data-toc-listed')
      expect(instance.getHTML()).not.toContain('data-toc-name')
    })

    it('reads back what it writes', () => {
      const source = createEditor([
        heading(2, 'Methods and materials', 'a', { tableOfContentsName: 'Methods' }),
        heading(2, 'Acknowledgements', 'b', { listed: false }),
      ])
      const html = source.getHTML()

      source.destroy()

      const instance = createEditor(html)

      expect(getHeadingTableOfContentsName(headingWithId(instance, 'a'))).toBe('Methods')
      expect(isHeadingListed(headingWithId(instance, 'b'))).toBe(false)
    })
  })
})
