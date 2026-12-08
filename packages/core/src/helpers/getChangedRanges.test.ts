import Bold from '@tiptap/extension-bold'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Editor } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { Step } from '@tiptap/pm/transform'
import { Mapping, Transform } from '@tiptap/pm/transform'
import { describe, expect, it } from 'vite-plus/test'

import type { ChangedRange } from './getChangedRanges.js'
import { getChangedRanges } from './getChangedRanges.js'
import { getSchema } from './getSchema.js'

/** "<p>hello world</p>" 0=doc, 1=<p>, 2..12="hello world", 13=</p>. */
function createDoc(): PMNode {
  const editor = new Editor({
    extensions: [Document, Paragraph, Text, Bold],
    content: '<p>hello world</p>',
  })
  const doc = editor.state.doc
  editor.destroy()

  return doc
}

describe('getChangedRanges', () => {
  it('from/to branch: AddMarkStep yields a changed range covering the marked text', () => {
    const doc = createDoc()
    const transform = new Transform(doc)

    // AddMarkStep carries from/to but its StepMap has no ranges.
    transform.addMark(2, 7, doc.type.schema.marks.bold.create())

    const changes = getChangedRanges(transform)

    expect(changes).toHaveLength(1)
    expect(changes[0].newRange).toEqual({ from: 2, to: 7 })
    expect(changes[0].oldRange).toEqual({ from: 2, to: 7 })
  })

  it('multiple steps: each range is mapped through later steps and back to the original doc', () => {
    const editor = new Editor({
      extensions: [Document, Paragraph, Text, Bold],
      content: '<p>hello world</p><p>second paragraph here</p>',
    })
    const doc = editor.state.doc
    const { schema } = doc.type
    editor.destroy()

    const transform = new Transform(doc)

    transform.insert(3, schema.text('abc'))
    transform.delete(8, 11)
    transform.addMark(2, 6, schema.marks.bold.create())
    transform.insert(20, schema.text('xyz'))
    transform.replaceWith(1, 4, schema.text('Q'))

    expect(getChangedRanges(transform)).toEqual([
      { oldRange: { from: 1, to: 3 }, newRange: { from: 1, to: 4 } },
      { oldRange: { from: 5, to: 8 }, newRange: { from: 6, to: 6 } },
      { oldRange: { from: 20, to: 20 }, newRange: { from: 18, to: 21 } },
    ])
  })

  it('many steps: contained ranges collapse to one', () => {
    const doc = createDoc()
    const transform = new Transform(doc)

    for (let index = 0; index < 200; index += 1) {
      transform.insert(2 + index, doc.type.schema.text('a'))
    }

    expect(getChangedRanges(transform)).toEqual([
      { oldRange: { from: 2, to: 2 }, newRange: { from: 2, to: 202 } },
    ])
  })

  it('no-position fallback branch: DocAttrStep produces no changed ranges', () => {
    const doc = createDoc()
    const transform = new Transform(doc)

    // DocAttrStep has no from/to/pos, so the loop returns early for this step.
    transform.setDocAttribute('title', 'demo')

    expect(getChangedRanges(transform)).toEqual([])
  })

  it('matches the reference on random transforms', () => {
    const kinds = new Set<number>()

    for (let seed = 1; seed <= 300; seed += 1) {
      const next = createRandom(seed)
      const transform = new Transform(createParagraphs(3 + next(8)))
      const stepCount = 1 + next(30)

      for (let index = 0; index < stepCount; index += 1) {
        addRandomStep(transform, next, kinds)
      }

      expect(getChangedRanges(transform), `seed ${seed}`).toEqual(referenceChangedRanges(transform))
    }

    expect(kinds.size).toBe(randomSteps.length)
  })

  it('matches the reference on rebased transforms with mirrored maps', () => {
    let mirrorCount = 0

    for (let seed = 1; seed <= 200; seed += 1) {
      const { transform, mirrors } = createRebasedTransform(seed)

      mirrorCount += mirrors
      expect(getChangedRanges(transform), `seed ${seed}`).toEqual(referenceChangedRanges(transform))
    }

    expect(mirrorCount).toBeGreaterThan(200)
  })

  it('keeps one range per node token in a batch of node markups', () => {
    const transform = new Transform(createParagraphs(400))

    paragraphPositions(transform.doc).forEach(pos => {
      transform.setNodeMarkup(pos, undefined, { align: 'center' })
    })

    const changes = getChangedRanges(transform)

    expect(changes).toHaveLength(800)
    expect(changes).toEqual(referenceChangedRanges(transform))
  })
})

const schema = getSchema([
  Document,
  Paragraph.extend({
    addAttributes() {
      return { align: { default: null } }
    },
  }),
  Text,
  Bold,
])

function createParagraphs(count: number): PMNode {
  return schema.nodes.doc.create(
    null,
    Array.from({ length: count }, (_, index) =>
      schema.nodes.paragraph.create(null, schema.text(`paragraph ${index}`)),
    ),
  )
}

function paragraphPositions(doc: PMNode): number[] {
  const positions: number[] = []

  doc.forEach((_, offset) => {
    positions.push(offset)
  })

  return positions
}

/** Seeded mulberry32, so a failing seed can be replayed. */
function createRandom(seed: number) {
  let state = seed >>> 0

  return (max: number) => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), state | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)

    return ((value ^ (value >>> 14)) >>> 0) % max
  }
}

type RandomStepContext = {
  transform: Transform
  next: (max: number) => number
  pos: number
  end: number
  inside: number
  paragraphCount: number
}

const randomSteps: ((context: RandomStepContext) => void)[] = [
  ({ transform, inside }) => {
    transform.insert(inside, schema.text('typed'))
  },
  ({ transform, next, inside, end }) => {
    transform.delete(inside, Math.min(inside + 1 + next(4), end))
  },
  ({ transform, next, pos }) => {
    transform.setNodeMarkup(pos, undefined, { align: ['left', 'center'][next(2)] })
  },
  ({ transform, next, pos }) => {
    transform.setNodeAttribute(pos, 'align', ['left', 'center'][next(2)])
  },
  ({ transform, inside, end }) => {
    transform.addMark(inside, Math.min(inside + 3, end), schema.marks.bold.create())
  },
  ({ transform, pos }) => {
    transform.insert(pos, [
      schema.nodes.paragraph.create(null, schema.text('inserted a')),
      schema.nodes.paragraph.create(null, schema.text('inserted b')),
    ])
  },
  // Same-size replacement: the map keeps its size but moves the positions inside it
  ({ transform, next, inside, end }) => {
    const size = Math.min(2 + next(3), end - inside)

    if (size < 2) {
      transform.insert(inside, schema.text('x'))
      return
    }

    transform.replaceWith(inside, inside + size, schema.text('#'.repeat(size)))
  },
  ({ transform, pos, end, inside, paragraphCount }) => {
    if (paragraphCount < 2) {
      transform.insert(inside, schema.text('x'))
      return
    }

    transform.delete(pos, end + 1)
  },
]

function addRandomStep(transform: Transform, next: (max: number) => number, kinds?: Set<number>) {
  const positions = paragraphPositions(transform.doc)

  if (!positions.length) {
    transform.insert(0, schema.nodes.paragraph.create(null, schema.text('new')))
    return
  }

  const pos = positions[next(positions.length)]
  const node = transform.doc.child(positions.indexOf(pos))
  const kind = next(randomSteps.length)

  kinds?.add(kind)
  randomSteps[kind]({
    transform,
    next,
    pos,
    end: pos + node.nodeSize - 1,
    inside: pos + 1 + next(node.content.size + 1),
    paragraphCount: positions.length,
  })
}

/** Local steps rebased over remote ones, as prosemirror-collab does. */
function createRebasedTransform(seed: number) {
  const next = createRandom(seed)
  const start = createParagraphs(3 + next(6))
  const local = new Transform(start)
  const remote = new Transform(start)

  for (let count = 1 + next(8); count > 0; count -= 1) {
    addRandomStep(local, next)
  }

  for (let count = 1 + next(8); count > 0; count -= 1) {
    addRandomStep(remote, next)
  }

  const transform = new Transform(local.doc)
  const mapping = new Mapping()
  const apply = (step: Step, mirrors?: number) => {
    if (transform.maybeStep(step).failed) {
      return false
    }

    mapping.appendMap(step.getMap(), mirrors)
    return true
  }

  for (let index = local.steps.length - 1; index >= 0; index -= 1) {
    apply(local.steps[index].invert(local.docs[index]))
  }

  remote.steps.forEach(step => apply(step))

  let mirrors = 0

  local.steps.forEach((step, index) => {
    const inverseIndex = local.steps.length - 1 - index
    const mapped = step.map(mapping.slice(inverseIndex + 1))

    if (mapped && apply(mapped, inverseIndex)) {
      mirrors += 1
    }
  })

  // Transform's own mapping has no mirrors
  const rebased = { steps: transform.steps, mapping } as unknown as Transform

  return { transform: rebased, mirrors }
}

/** The algorithm before maps that move no position were skipped. */
function referenceChangedRanges(transform: Transform): ChangedRange[] {
  const { mapping, steps } = transform
  const inverted = mapping.invert()
  const changes: ChangedRange[] = []

  mapping.maps.forEach((stepMap, index) => {
    const ranges: { from: number; to: number }[] = []

    stepMap.forEach((from, to) => {
      ranges.push({ from, to })
    })

    if (!ranges.length) {
      const { from, to } = steps[index] as Step & { from?: number; to?: number }

      if (from === undefined || to === undefined) {
        return
      }

      ranges.push({ from, to })
    }

    const rest = mapping.slice(index)

    ranges.forEach(({ from, to }) => {
      const newStart = rest.map(from, -1)
      const newEnd = rest.map(to)

      changes.push({
        oldRange: { from: inverted.map(newStart, -1), to: inverted.map(newEnd) },
        newRange: { from: newStart, to: newEnd },
      })
    })
  })

  const unique = changes.filter(
    (change, index) =>
      changes.findIndex(other => JSON.stringify(other) === JSON.stringify(change)) === index,
  )

  if (unique.length === 1) {
    return unique
  }

  return unique.filter(
    (change, index) =>
      !unique.some(
        (other, otherIndex) =>
          otherIndex !== index &&
          change.oldRange.from >= other.oldRange.from &&
          change.oldRange.to <= other.oldRange.to &&
          change.newRange.from >= other.newRange.from &&
          change.newRange.to <= other.newRange.to,
      ),
  )
}
