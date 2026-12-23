import { Fragment, type Schema } from 'prosemirror-model'
import * as Y from 'yjs'
import { equalAttributeValue } from '../reconciliation/equalAttributeValue.js'
import { getSplitText, splitAttribute } from './getSplitText.js'

const sameGap = (item: Y.Item, other: Y.Item) =>
  Y.compareIDs(item.origin, other.origin) && Y.compareIDs(item.rightOrigin, other.rightOrigin)

// Even a same-length replacement must keep its own characters.
const unchanged = (text: Y.XmlText, client: number, end: number) => {
  if (!Number.isSafeInteger(end)) return false
  for (let part = text._start; part; part = part.right) {
    if (part.deleted) continue
    if (part.id.client !== client || part.id.clock + part.length > end) return false
  }
  return true
}

const readCopy = (item: Y.Item, schema: Schema) => {
  const text = getSplitText(item)
  if (!text || !(text.parent instanceof Y.XmlElement)) return
  const marker = text.getAttribute(splitAttribute)
  if (
    marker?.length !== text.length ||
    typeof marker.source !== 'string' ||
    !['prefix', 'suffix'].includes(marker.side) ||
    !schema.nodes[text.parent.nodeName]?.validContent(Fragment.empty) ||
    !unchanged(text, item.id.client, marker.end)
  )
    return
  return { text, marker, delta: text.toDelta() }
}

// An already emptied copy can sit between two concurrent splits.
function* siblingsInGap(added: Y.Item) {
  let first = added
  while (first.prev && sameGap(added, first.prev)) first = first.prev
  for (let item: Y.Item | null = first; item && sameGap(added, item); item = item.next) yield item
}

const matchingCopies = (added: Y.Item, schema: Schema, checked: Set<Y.Item>) => {
  const original = readCopy(added, schema)
  if (!original) return []
  const copies: Y.XmlText[] = []
  for (const item of siblingsInGap(added)) {
    const copy = item === added ? original : readCopy(item, schema)
    if (
      !copy ||
      copy.marker.source !== original.marker.source ||
      copy.marker.side !== original.marker.side ||
      !equalAttributeValue(copy.delta, original.delta)
    )
      continue
    checked.add(item)
    copies.push(copy.text)
  }
  // Keep the text on the outer side of both paragraph breaks.
  if (original.marker.side === 'suffix') copies.pop()
  else copies.shift()
  return copies
}

export const findDuplicateSplitText = (
  events: Y.YEvent<Y.AbstractType<unknown>>[],
  schema: Schema,
) => {
  const duplicates: Y.XmlText[] = []
  const checked = new Set<Y.Item>()
  for (const event of events) {
    if (!(event.target instanceof Y.XmlFragment)) continue
    for (const added of event.changes.added) {
      if (!checked.has(added)) duplicates.push(...matchingCopies(added, schema, checked))
    }
  }
  return duplicates
}
