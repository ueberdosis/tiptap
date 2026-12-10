import { Schema } from '@tiptap/pm/model'
import { describe, expect, it, vi } from 'vite-plus/test'

import { createContentValidator } from './createContentValidator.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'text*' },
    pair: { group: 'block', content: 'paragraph paragraph' },
    text: {},
  },
})

const { nodes } = schema
const paragraph = (text: string) => nodes.paragraph.create(null, schema.text(text))

describe('createContentValidator', () => {
  it('matches validContent', () => {
    const hasValidContent = createContentValidator()

    expect(hasValidContent(nodes.pair.create(null, [paragraph('L'), paragraph('R')]))).toBe(true)
    expect(hasValidContent(nodes.pair.create(null, [paragraph('L')]))).toBe(false)
  })

  it('checks each node once', () => {
    const hasValidContent = createContentValidator()
    const pair = nodes.pair.create(null, [paragraph('L')])
    const validContent = vi.spyOn(nodes.pair, 'validContent')

    hasValidContent(pair)
    hasValidContent(pair)

    expect(validContent).toHaveBeenCalledTimes(1)
    validContent.mockRestore()
  })
})
