import { describe, expect, it } from 'vite-plus/test'

import { decodeHtmlEntities, encodeHtmlEntities } from './htmlEntities.js'

describe('decodeHtmlEntities', () => {
  it('decodes &lt; to <', () => {
    expect(decodeHtmlEntities('&lt;div&gt;')).toBe('<div>')
  })

  it('decodes &amp; to &', () => {
    expect(decodeHtmlEntities('a &amp; b')).toBe('a & b')
  })

  it('decodes &quot; to "', () => {
    expect(decodeHtmlEntities('&quot;hello&quot;')).toBe('"hello"')
  })

  it('decodes decimal numeric entities like &#39;', () => {
    expect(decodeHtmlEntities('it&#39;s')).toBe("it's")
  })

  it('decodes hex numeric entities like &#x27;', () => {
    expect(decodeHtmlEntities('&#x27;')).toBe("'")
  })

  it('decodes decimal numeric entities for non-ASCII characters like &#8212;', () => {
    expect(decodeHtmlEntities('&#8212;')).toBe('\u2014')
  })

  it('leaves hex references over 6 digits as a literal (exceeds CommonMark digit limit)', () => {
    expect(decodeHtmlEntities('&#xFFFFFFFF;')).toBe('&#xFFFFFFFF;')
  })

  it('leaves an 8-digit decimal reference as a literal (format exceeds the limit)', () => {
    expect(decodeHtmlEntities('&#12345678;')).toBe('&#12345678;')
  })

  it('replaces NUL, lone surrogates, and out-of-range code points with U+FFFD', () => {
    expect(decodeHtmlEntities('&#1114112;')).toBe('\uFFFD')
    expect(decodeHtmlEntities('&#xFFFFFF;')).toBe('\uFFFD')
    expect(decodeHtmlEntities('&#1234567;8')).toBe('\uFFFD8')
    expect(decodeHtmlEntities('&#0;')).toBe('\uFFFD')
    expect(decodeHtmlEntities('&#xD800;')).toBe('\uFFFD')
    expect(decodeHtmlEntities('&#xDFFF;')).toBe('\uFFFD')
  })

  it('decodes valid boundary code points around surrogates and max Unicode', () => {
    expect(decodeHtmlEntities('&#xD7FF;')).toBe(String.fromCodePoint(0xd7ff))
    expect(decodeHtmlEntities('&#xE000;')).toBe(String.fromCodePoint(0xe000))
    expect(decodeHtmlEntities('&#x10FFFF;')).toBe(String.fromCodePoint(0x10ffff))
  })

  it('remaps Windows-1252 C1 code points and preserves unmapped C1 controls', () => {
    expect(decodeHtmlEntities('&#128;')).toBe('\u20AC')
    expect(decodeHtmlEntities('&#151;')).toBe('\u2014')
    expect(decodeHtmlEntities('&#147;')).toBe('\u201C')
    expect(decodeHtmlEntities('&#148;')).toBe('\u201D')
    expect(decodeHtmlEntities('&#x80;')).toBe('\u20AC')
    expect(decodeHtmlEntities('&#129;')).toBe('\u0081')
    expect(decodeHtmlEntities('&#141;')).toBe('\u008D')
  })

  it('decodes in a single pass without re-scanning replaced output', () => {
    expect(decodeHtmlEntities('&amp;lt;')).toBe('&lt;')
    expect(decodeHtmlEntities('&amp;#39;')).toBe('&#39;')
    expect(decodeHtmlEntities('&#38;#x27;')).toBe('&#x27;')
    expect(decodeHtmlEntities('&#38;lt;')).toBe('&lt;')
    expect(decodeHtmlEntities('&#38;amp;')).toBe('&amp;')
  })

  it('returns plain text unchanged', () => {
    expect(decodeHtmlEntities('hello world')).toBe('hello world')
  })
})

describe('encodeHtmlEntities', () => {
  it('encodes < to &lt;', () => {
    expect(encodeHtmlEntities('<div>')).toBe('&lt;div&gt;')
  })

  it('encodes & to &amp;', () => {
    expect(encodeHtmlEntities('a & b')).toBe('a &amp; b')
  })

  it('does not encode " (quotes are valid in markdown)', () => {
    expect(encodeHtmlEntities('"hello"')).toBe('"hello"')
  })

  it('returns plain text unchanged', () => {
    expect(encodeHtmlEntities('hello world')).toBe('hello world')
  })
})

describe('roundtrip', () => {
  it.each(['<div>', 'a & b', 'x < y & y > z'])('encode then decode roundtrips: %s', input => {
    expect(decodeHtmlEntities(encodeHtmlEntities(input))).toBe(input)
  })
})
