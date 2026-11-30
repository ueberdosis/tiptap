/**
 * @vitest-environment node
 */

import {
  extractHtmlTagNames,
  htmlContainsUnrecognizedTag,
  isHtmlUnknownTagName,
} from './htmlTagDetection.js'
import { describe, expect, it } from 'vite-plus/test'

describe('htmlTagDetection', () => {
  describe('extractHtmlTagNames', () => {
    it('extracts tag names from opening and closing tags', () => {
      expect(extractHtmlTagNames('<em>hi</em>')).toEqual(['em', 'em'])
    })

    it('extracts the first token as tag name for unknown angle-bracket text', () => {
      expect(extractHtmlTagNames('<enter foo bar>')).toEqual(['enter'])
    })

    it('returns an empty array when no tags are present', () => {
      expect(extractHtmlTagNames('plain text')).toEqual([])
    })

    it('ignores tag-like text inside attributes and comments', () => {
      expect(extractHtmlTagNames('<em title="Use <pod-name>">value</em>')).toEqual(['em', 'em'])
      expect(extractHtmlTagNames('<!-- <pod-name> -->')).toEqual([])
    })
  })

  describe('isHtmlUnknownTagName', () => {
    it('treats non-standard non-hyphenated tags as unknown', () => {
      expect(isHtmlUnknownTagName('enter')).toBe(true)
    })

    it('treats standard HTML tags as known', () => {
      expect(isHtmlUnknownTagName('em')).toBe(false)
      expect(isHtmlUnknownTagName('br')).toBe(false)
      expect(isHtmlUnknownTagName('span')).toBe(false)
    })

    it('treats hyphenated tag names as known custom elements', () => {
      expect(isHtmlUnknownTagName('my-mention')).toBe(false)
      expect(isHtmlUnknownTagName('my-el')).toBe(false)
      expect(isHtmlUnknownTagName('pod-name')).toBe(false)
    })

    it('treats common SVG child elements as known', () => {
      expect(isHtmlUnknownTagName('circle')).toBe(false)
      expect(isHtmlUnknownTagName('path')).toBe(false)
      expect(isHtmlUnknownTagName('g')).toBe(false)
      expect(isHtmlUnknownTagName('rect')).toBe(false)
      expect(isHtmlUnknownTagName('linearGradient')).toBe(false)
      expect(isHtmlUnknownTagName('clipPath')).toBe(false)
    })
  })

  describe('htmlContainsUnrecognizedTag', () => {
    const emptySchema = new Set<string>()

    it('returns true for unknown angle-bracket placeholders', () => {
      expect(htmlContainsUnrecognizedTag('<enter foo bar>', emptySchema)).toBe(true)
      expect(htmlContainsUnrecognizedTag('<this is a placeholder>', emptySchema)).toBe(true)
    })

    it('returns false for standard HTML elements', () => {
      expect(htmlContainsUnrecognizedTag('<em></em>', emptySchema)).toBe(false)
      expect(htmlContainsUnrecognizedTag('<em>hi</em>', emptySchema)).toBe(false)
      expect(htmlContainsUnrecognizedTag('<br>', emptySchema)).toBe(false)
    })

    it('returns true for hyphenated tags not declared in the schema', () => {
      expect(htmlContainsUnrecognizedTag('<my-el></my-el>', emptySchema)).toBe(true)
      expect(htmlContainsUnrecognizedTag('<pod-name>', emptySchema)).toBe(true)
    })

    it('returns false for hyphenated tags declared in the schema', () => {
      const schemaTags = new Set(['my-el'])
      expect(htmlContainsUnrecognizedTag('<my-el></my-el>', schemaTags)).toBe(false)
    })

    it('returns false when schema declares a non-standard tag', () => {
      const schemaTags = new Set(['something'])
      expect(htmlContainsUnrecognizedTag('<something>happy</something>', schemaTags)).toBe(false)
    })

    it('returns false when no tags are present', () => {
      expect(htmlContainsUnrecognizedTag('no tags here', emptySchema)).toBe(false)
    })

    it('returns false for SVG elements', () => {
      expect(
        htmlContainsUnrecognizedTag('<svg><circle cx="10" cy="10" r="5"/></svg>', emptySchema),
      ).toBe(false)
      expect(htmlContainsUnrecognizedTag('<svg><path d="M0 0"/></svg>', emptySchema)).toBe(false)
    })

    it('does not treat placeholders inside attributes or comments as unrecognized', () => {
      expect(
        htmlContainsUnrecognizedTag('<em title="Use <pod-name>">value</em>', emptySchema),
      ).toBe(false)
      expect(htmlContainsUnrecognizedTag('<!-- <pod-name> -->', emptySchema)).toBe(false)
    })

    it('recognizes elements matched only by schema attribute selectors', () => {
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['[data-kind="widget"]'],
      }
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-kind="widget">value</custom-node>', schema),
      ).toBe(false)
      expect(htmlContainsUnrecognizedTag('<custom-node>value</custom-node>', schema)).toBe(true)
    })

    it('requires the conditions of a tag selector to be met', () => {
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['custom-node[data-kind="widget"]'],
      }
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-kind="widget">value</custom-node>', schema),
      ).toBe(false)
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-kind="other">value</custom-node>', schema),
      ).toBe(true)
    })

    it('does not accept a longer attribute name for an attribute selector', () => {
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['[data-kind="widget"]'],
      }
      expect(
        htmlContainsUnrecognizedTag(
          '<custom-node other-data-kind="widget">v</custom-node>',
          schema,
        ),
      ).toBe(true)
    })

    it('ignores whitespace between an attribute name and its value', () => {
      expect(
        htmlContainsUnrecognizedTag('<em title= "Use <pod-name>">value</em>', emptySchema),
      ).toBe(false)
    })

    it('checks every element of a repeated name on its own attributes', () => {
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['[data-kind="widget"]'],
      }
      expect(
        htmlContainsUnrecognizedTag(
          '<custom-node>first</custom-node><custom-node data-kind="widget">second</custom-node>',
          schema,
        ),
      ).toBe(true)
    })

    it('applies CSS attribute operators when matching selectors', () => {
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['custom-node[data-kind^="w"]'],
      }
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-kind="widget">x</custom-node>', schema),
      ).toBe(false)
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-kind="gadget">x</custom-node>', schema),
      ).toBe(true)
    })

    it('keeps a tag declared by a selector it cannot evaluate', () => {
      // `:not(...)` is not evaluated here, but the schema does declare the tag,
      // so the markup must not be downgraded to literal text.
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['custom-node:not([data-kind="x"])'],
      }
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-kind="y">x</custom-node>', schema),
      ).toBe(false)
    })

    it('compares attribute values after decoding character references', () => {
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['custom-node[data-label="A&B"]'],
      }
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-label="A&amp;B">x</custom-node>', schema),
      ).toBe(false)
      expect(
        htmlContainsUnrecognizedTag('<custom-node data-label="A">x</custom-node>', schema),
      ).toBe(true)
    })

    it('does not start a comment inside a quoted attribute value', () => {
      // The `<!--` is attribute text, so the closing `-->` later in the fragment
      // must not swallow the placeholder between them.
      expect(
        htmlContainsUnrecognizedTag(
          '<span title="<!--">before <enter value here> after</span> -->',
          emptySchema,
        ),
      ).toBe(true)
      expect(extractHtmlTagNames('<span title="<!--">x</span> -->')).toEqual(['span', 'span'])
    })

    it('recognizes elements matched only by a class selector', () => {
      const schema = {
        tagNames: new Set<string>(),
        selectors: ['.widget'],
      }
      expect(
        htmlContainsUnrecognizedTag('<custom-node class="widget">value</custom-node>', schema),
      ).toBe(false)
      expect(
        htmlContainsUnrecognizedTag('<custom-node class="other">value</custom-node>', schema),
      ).toBe(true)
    })
  })
})
