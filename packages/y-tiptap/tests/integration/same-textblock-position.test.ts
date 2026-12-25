import { assert, describe, it } from 'vite-plus/test'
import { findSameTextblockPosition } from '../../src/lib/utils/positions/findSameTextblockPosition.js'
import { schema } from '../utils/testSchema.js'

const line = (text: string) => schema.node('paragraph', null, text ? schema.text(text) : [])
const doc = (...texts: string[]) => schema.node('doc', null, texts.map(line))

describe('findSameTextblockPosition', () => {
  it('keeps the line when only its wrappers changed', () => {
    const wrapped = schema.node(
      'doc',
      null,
      schema.node('blockquote', null, [line('one'), line('two')]),
    )

    assert.strictEqual(findSameTextblockPosition(doc('one', 'two'), wrapped, 7), 8)
  })

  it('keeps the line when only the lines above it changed', () => {
    assert.strictEqual(findSameTextblockPosition(doc('1.one', 'two'), doc('one', 'two'), 9), 7)
  })

  it('keeps the line when only the lines below it changed', () => {
    assert.strictEqual(findSameTextblockPosition(doc('one', '1.two'), doc('one', 'two'), 2), 2)
  })

  // The caret is in the first "a". It moved to the end, so the other "a" now has its place in order.
  it('gives up when a line moved past an equal line', () => {
    const oldDoc = doc('todo', 'a', 'title', 'a')
    const newDoc = doc('todo', 'title', 'a', 'a')

    assert.strictEqual(findSameTextblockPosition(oldDoc, newDoc, 8), null)
  })

  it('gives up when a textblock was added or removed', () => {
    assert.strictEqual(findSameTextblockPosition(doc(''), doc('', ''), 1), null)
  })

  it('gives up when the text of the line changed', () => {
    assert.strictEqual(findSameTextblockPosition(doc('one'), doc('ones'), 2), null)
  })
})
