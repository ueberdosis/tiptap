import { Schema } from 'prosemirror-model'
import { expect, it } from 'vite-plus/test'
import { createEmptyMeta } from './createEmptyMeta.js'
import { marksToAttributes } from './marksToAttributes.js'

const schema = new Schema({
  nodes: { doc: { content: 'text*' }, text: {} },
  marks: {
    link: {
      attrs: {
        href: {},
        title: { default: null },
        target: { default: '_blank' },
      },
    },
  },
})

it.each([
  ['skips null attributes with a null default', { href: '/a' }, { href: '/a', target: '_blank' }],
  [
    'keeps values set on null-default attributes',
    { href: '/a', title: 'A' },
    { href: '/a', title: 'A', target: '_blank' },
  ],
  [
    'keeps null attributes with a non-null default',
    { href: '/a', target: null },
    { href: '/a', target: null },
  ],
])('%s', (_name, attrs, expected) => {
  const mark = schema.mark('link', attrs)

  expect(marksToAttributes([mark], createEmptyMeta())).toEqual({ link: expected })
})
