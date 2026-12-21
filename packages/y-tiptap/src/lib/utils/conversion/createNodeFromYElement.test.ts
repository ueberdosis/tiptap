import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { schema } from '../../../../tests/utils/testSchema.js'
import { createEmptyMeta } from './createEmptyMeta.js'
import { createNodeFromYElement } from './createNodeFromYElement.js'
import { elementMarksAttribute } from './elementMarksAttribute.js'

it('converts text with many formatting runs', () => {
  const document = new Y.Doc()
  try {
    const paragraph = new Y.XmlElement('paragraph')
    const text = new Y.XmlText()
    document.getXmlFragment('prosemirror').insert(0, [paragraph])
    paragraph.insert(0, [text])
    text.applyDelta(
      Array.from({ length: 150_000 }, (_, index) => ({
        insert: 'a',
        attributes: index % 2 === 0 ? { strong: {} } : {},
      })),
    )

    const node = createNodeFromYElement(paragraph, schema, createEmptyMeta())

    expect(node?.childCount).toBe(150_000)
  } finally {
    document.destroy()
  }
})

it('does not merge shared text while projecting a snapshot', () => {
  const document = new Y.Doc({ gc: false })
  try {
    const paragraph = new Y.XmlElement('paragraph')
    document.getXmlFragment('prosemirror').insert(0, [paragraph])
    paragraph.insert(0, [new Y.XmlText('Hello'), new Y.XmlText(' world')])
    const snapshot = Y.snapshot(document)
    const before = Y.encodeStateAsUpdate(document)

    const node = createNodeFromYElement(paragraph, schema, createEmptyMeta(), snapshot, snapshot)

    expect(node?.textContent).toBe('Hello world')
    expect(paragraph.length).toBe(2)
    expect(Y.encodeStateAsUpdate(document)).toEqual(before)
  } finally {
    document.destroy()
  }
})

const createImage = (document: Y.Doc, marks: unknown) => {
  const image = new Y.XmlElement('image')
  image.setAttribute('src', '/image.png')
  image.setAttribute(elementMarksAttribute, marks)
  document.getXmlFragment('prosemirror').insert(0, [image])
  return image
}

it('restores the marks stored on an element', () => {
  const document = new Y.Doc()
  try {
    const image = createImage(document, [{ type: 'comment', attrs: { id: 'one' } }])

    const node = createNodeFromYElement(image, schema, createEmptyMeta())

    expect(node?.attrs.src).toBe('/image.png')
    expect(node?.marks).toEqual([schema.mark('comment', { id: 'one' })])
  } finally {
    document.destroy()
  }
})

it('reports stored element marks the schema does not know', () => {
  const document = new Y.Doc()
  try {
    const image = createImage(document, [{ type: 'unknown' }])
    const errors: Error[] = []
    const meta = createEmptyMeta()
    meta.reportInvalidContent = error => errors.push(error)

    expect(createNodeFromYElement(image, schema, meta)).toBeNull()
    expect(errors).toHaveLength(1)
  } finally {
    document.destroy()
  }
})
