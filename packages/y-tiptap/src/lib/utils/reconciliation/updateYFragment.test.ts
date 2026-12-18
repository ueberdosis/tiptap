import { Schema } from 'prosemirror-model'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import * as Y from 'yjs'

import { ySyncPluginKey } from '../../plugins/keys.js'
import { createEmptyMeta } from '../conversion/createEmptyMeta.js'
import { yXmlFragmentToProsemirrorJSON } from '../conversion/yXmlFragmentToProsemirrorJSON.js'
import { findMappedChildAnchors } from './findMappedChildAnchors.js'
import { updateYFragment } from './updateYFragment.js'

vi.mock('./findMappedChildAnchors.js', { spy: true })

const schema = new Schema({
  nodes: {
    doc: { content: 'block*' },
    paragraph: {
      group: 'block',
      content: 'text*',
      attrs: { id: { default: null }, ychange: { default: null } },
    },
    heading: { group: 'block', content: 'text*' },
    blockquote: { group: 'block', content: 'block+' },
    text: {},
  },
})

const paragraph = (text: string) => schema.node('paragraph', null, text ? schema.text(text) : [])
const heading = (text: string) => schema.node('heading', null, schema.text(text))
const paragraphs = (count: number) =>
  Array.from({ length: count }, (_, index) => paragraph(`Paragraph ${index}`))
const first = paragraph('First')
const second = paragraph('Second')
const inserted = paragraph('Inserted')

describe('updateYFragment', () => {
  const documents: Y.Doc[] = []

  afterEach(() => {
    documents.forEach(document => document.destroy())
    documents.length = 0
  })

  const createFragment = () => {
    const document = new Y.Doc()
    documents.push(document)

    return { document, fragment: document.getXmlFragment('prosemirror'), meta: createEmptyMeta() }
  }

  it.each([
    { name: 'updates text', before: [first], after: [inserted] },
    { name: 'inserts at the start', before: [first, second], after: [inserted, first, second] },
    {
      name: 'inserts between mapped children',
      before: [first, second],
      after: [first, inserted, second],
    },
    { name: 'inserts at the end', before: [first], after: [first, inserted] },
    { name: 'deletes the first child', before: [first, second], after: [second] },
    { name: 'deletes all children', before: [first, second], after: [] },
    { name: 'replaces a node type', before: [first], after: [heading('First')] },
    {
      name: 'matches the left child',
      before: [first, heading('Second')],
      after: [inserted, paragraph('Last')],
    },
    {
      name: 'matches the right child',
      before: [heading('First'), second],
      after: [inserted, paragraph('Last')],
    },
  ])('$name', ({ before, after }) => {
    const { document, fragment, meta } = createFragment()
    updateYFragment(document, fragment, schema.node('doc', null, before), meta)

    const next = schema.node('doc', null, after)
    updateYFragment(document, fragment, next, meta)

    expect(schema.nodeFromJSON(yXmlFragmentToProsemirrorJSON(fragment)).toJSON()).toEqual(
      next.toJSON(),
    )
  })

  it('preserves mapped children when inserting between them', () => {
    const { document, fragment, meta } = createFragment()
    updateYFragment(document, fragment, schema.node('doc', null, [first, second]), meta)
    const firstElement = fragment.get(0)
    const secondElement = fragment.get(1)

    updateYFragment(document, fragment, schema.node('doc', null, [first, inserted, second]), meta)

    expect(fragment.get(0)).toBe(firstElement)
    expect(fragment.get(2)).toBe(secondElement)
    expect(meta.mapping.get(firstElement)).toBe(first)
    expect(meta.mapping.get(secondElement)).toBe(second)
  })

  it('keeps an unchanged child when two shared nodes move past it', () => {
    const { document, fragment, meta } = createFragment()
    const third = paragraph('Third')
    const fourth = paragraph('Fourth')
    const before = schema.node('doc', null, [first, first, second, third, fourth])
    updateYFragment(document, fragment, before, meta)
    const unchanged = fragment.get(2)

    const next = schema.node('doc', null, [second, first, first, third, fourth])
    updateYFragment(document, fragment, next, meta)

    expect(fragment.get(0)).toBe(unchanged)
  })

  it('skips mapped children when comparing an edited parent', () => {
    const { document, fragment, meta } = createFragment()
    const quote = schema.node('blockquote', null, [first, second])
    updateYFragment(document, fragment, schema.node('doc', null, [quote]), meta)
    const quoteElement = fragment.get(0)

    if (!(quoteElement instanceof Y.XmlElement)) {
      throw new Error('Expected a blockquote element')
    }

    const firstElement = quoteElement.get(0)

    if (!(firstElement instanceof Y.XmlElement)) {
      throw new Error('Expected a paragraph element')
    }

    const toArray = vi.spyOn(firstElement, 'toArray')
    const next = schema.node('doc', null, [quote.copy(quote.content.replaceChild(1, inserted))])

    updateYFragment(document, fragment, next, meta)

    expect(toArray).not.toHaveBeenCalled()
    expect(schema.nodeFromJSON(yXmlFragmentToProsemirrorJSON(fragment)).toJSON()).toEqual(
      next.toJSON(),
    )
  })

  it('groups direct mapped-child updates in one sync transaction', () => {
    const { document, fragment, meta } = createFragment()
    updateYFragment(document, fragment, schema.node('doc', null, [first, second]), meta)
    const next = schema.node('doc', null, [first, inserted, second, heading('Last')])
    const updates: unknown[] = []
    document.on('update', (_update, origin) => {
      const content = schema.nodeFromJSON(yXmlFragmentToProsemirrorJSON(fragment)).toJSON()
      updates.push({ origin, content })
    })

    updateYFragment(document, fragment, next, meta)

    expect(updates).toHaveLength(1)
    expect(updates).toEqual([{ origin: ySyncPluginKey, content: next.toJSON() }])
  })

  it('keeps the existing text type when its content becomes empty', () => {
    const { document, fragment, meta } = createFragment()
    updateYFragment(document, fragment, schema.node('doc', null, [first]), meta)
    const element = fragment.get(0)

    if (!(element instanceof Y.XmlElement)) {
      throw new Error('Expected a paragraph element')
    }

    const text = element.get(0)
    updateYFragment(document, fragment, schema.node('doc', null, [paragraph('')]), meta)

    expect(fragment.get(0)).toBe(element)
    expect(element.get(0)).toBe(text)
    expect(text.toString()).toBe('')
    expect(meta.mapping.has(text)).toBe(false)
  })

  it('removes obsolete attributes and preserves snapshot annotations', () => {
    const { document, fragment, meta } = createFragment()
    updateYFragment(document, fragment, schema.node('doc', null, [first]), meta)
    const element = fragment.get(0)

    if (!(element instanceof Y.XmlElement)) {
      throw new Error('Expected a paragraph element')
    }

    element.setAttribute('id', 'old')
    element.setAttribute('obsolete', 'old')
    element.setAttribute('ychange', 'existing')
    const next = schema.node('paragraph', { id: null, ychange: 'new' }, schema.text('First'))

    updateYFragment(document, fragment, schema.node('doc', null, [next]), meta)

    expect(element.getAttributes()).toEqual({ ychange: 'existing' })
  })

  describe('anchor search', () => {
    type Paragraph = ReturnType<typeof paragraph>

    const typeInto = (node: Paragraph) => paragraph(`${node.textContent}x`)

    const setUp = (children: Paragraph[]) => {
      const { document, fragment, meta } = createFragment()
      updateYFragment(document, fragment, schema.node('doc', null, children), meta)
      vi.mocked(findMappedChildAnchors).mockClear()

      return { document, fragment, meta, nodes: [...children], elements: fragment.toArray() }
    }

    const update = (setup: ReturnType<typeof setUp>, children: Paragraph[]) => {
      const next = schema.node('doc', null, children)
      updateYFragment(setup.document, setup.fragment, next, setup.meta)

      expect(schema.nodeFromJSON(yXmlFragmentToProsemirrorJSON(setup.fragment)).eq(next)).toBe(true)
    }

    const countKeptBlocks = (setup: ReturnType<typeof setUp>, children: Paragraph[]) =>
      children.filter((child, index) => {
        const original = setup.nodes.indexOf(child)
        return original !== -1 && setup.fragment.get(index) === setup.elements[original]
      }).length

    it('skips the anchor search when typing into one of 2,000 blocks', () => {
      const children = paragraphs(2000)
      const setup = setUp(children)
      children[500] = typeInto(children[500])

      update(setup, children)

      expect(findMappedChildAnchors).not.toHaveBeenCalled()
      expect(setup.fragment.toArray()).toHaveLength(2000)
      expect(countKeptBlocks(setup, children)).toBe(1999)
      expect(setup.fragment.get(500)).toBe(setup.elements[500])
    })

    it.each([
      {
        name: 'moves a block',
        kept: 19,
        edit: (children: Paragraph[]) => children.splice(12, 0, ...children.splice(10, 1)),
      },
      {
        name: 'prepends a block',
        kept: 20,
        edit: (children: Paragraph[]) => children.unshift(inserted),
      },
      {
        name: 'pastes blocks',
        kept: 20,
        edit: (children: Paragraph[]) =>
          children.splice(10, 0, paragraph('Pasted 1'), paragraph('Pasted 2')),
      },
      {
        name: 'types and prepends a block',
        kept: 19,
        edit: (children: Paragraph[]) => {
          children[10] = typeInto(children[10])
          children.unshift(inserted)
        },
      },
    ])('runs the anchor search when it $name', ({ kept, edit }) => {
      const children = paragraphs(20)
      const setup = setUp(children)
      edit(children)

      update(setup, children)

      expect(findMappedChildAnchors).toHaveBeenCalled()
      expect(countKeptBlocks(setup, children)).toBe(kept)
    })

    it('keeps shared blocks when typing into another block', () => {
      const shared = paragraph('Shared')
      const children = [first, shared, shared, second]
      const setup = setUp(children)
      children[3] = typeInto(second)

      update(setup, children)

      setup.elements.forEach((element, index) => expect(setup.fragment.get(index)).toBe(element))
    })
  })
})
