import { describe, expect, it } from 'vite-plus/test'

import { htmlAttrsToReactProps } from './htmlAttrsToReactProps.js'

describe('htmlAttrsToReactProps', () => {
  it('converts formnovalidate as a boolean prop', () => {
    expect(htmlAttrsToReactProps({ formnovalidate: '' })).toEqual({ formNoValidate: true })
    expect(htmlAttrsToReactProps({ formnovalidate: 'formnovalidate' })).toEqual({
      formNoValidate: true,
    })
    expect(htmlAttrsToReactProps({ formnovalidate: 'false' })).toEqual({ formNoValidate: false })
  })

  it('preserves semicolons inside quoted CSS values and url() functions', () => {
    expect(
      htmlAttrsToReactProps({
        style:
          '--label: "A; B"; background-image: url("data:image/svg+xml;utf8,<svg></svg>"); color: red',
      }),
    ).toEqual({
      style: {
        '--label': '"A; B"',
        backgroundImage: 'url("data:image/svg+xml;utf8,<svg></svg>")',
        color: 'red',
      },
    })
  })

  it('handles contenteditable and spellcheck keywords case-insensitively', () => {
    expect(htmlAttrsToReactProps({ contenteditable: 'FALSE', spellcheck: 'TRUE' })).toEqual({
      contentEditable: false,
      spellCheck: true,
    })
    expect(htmlAttrsToReactProps({ contenteditable: 'PLAINTEXT-ONLY' })).toEqual({
      contentEditable: 'plaintext-only',
    })
    expect(htmlAttrsToReactProps({ contenteditable: '', spellcheck: 'FALSE' })).toEqual({
      contentEditable: true,
      spellCheck: false,
    })
  })

  it('ignores prototype properties such as __proto__ and toString', () => {
    const attrs = Object.assign(Object.create(null), {
      __proto__: 'ignored',
      toString: 'plain',
      'data-label': 'safe',
    }) as Record<string, string>

    expect(() => htmlAttrsToReactProps(attrs)).not.toThrow()
    expect(htmlAttrsToReactProps(attrs)).toMatchObject({
      toString: 'plain',
      'data-label': 'safe',
    })
  })
})
