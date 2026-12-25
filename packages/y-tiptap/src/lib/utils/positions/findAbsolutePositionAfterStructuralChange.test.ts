import { Schema } from 'prosemirror-model'
import { expect, it } from 'vite-plus/test'
import { findAbsolutePositionAfterStructuralChange } from './findAbsolutePositionAfterStructuralChange.js'

const listSchema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'text*' },
    heading: { group: 'block', attrs: { level: { default: 2 } }, content: 'text*' },
    bulletList: { group: 'block', content: 'listItem+' },
    orderedList: { group: 'block', content: 'listItem+' },
    listItem: { content: 'paragraph block*' },
    text: { group: 'inline' },
  },
})

const p = (text: string) => listSchema.node('paragraph', null, text ? [listSchema.text(text)] : [])
const li = (text: string, nested?: ReturnType<typeof listSchema.node>) =>
  listSchema.node('listItem', null, nested ? [p(text), nested] : [p(text)])

it('recovers caret inside a list item when the list type changes from bulletList to orderedList', () => {
  const oldDoc = listSchema.node('doc', null, [
    listSchema.node('bulletList', null, [li('one'), li('two')]),
    listSchema.node('heading', { level: 2 }, [listSchema.text('After')]),
  ])
  const newDoc = listSchema.node('doc', null, [
    listSchema.node('orderedList', null, [li('one'), li('two')]),
    listSchema.node('heading', { level: 2 }, [listSchema.text('After')]),
  ])

  // End of "two" in oldDoc: <ul>(0) <li>(1) <p>(2) one(3..6) </p>(6) </li>(7) <li>(8) <p>(9) two(10..13)
  const oldPos = 13
  const recovered = findAbsolutePositionAfterStructuralChange(oldDoc, newDoc, oldPos)
  expect(recovered).not.toBeNull()
  const $recovered = newDoc.resolve(recovered!)
  expect($recovered.parent.textContent).toBe('two')
  expect($recovered.parentOffset).toBe(3)
})

it('recovers caret inside a list item when the list is turned off or indented', () => {
  const oldDoc = listSchema.node('doc', null, [
    listSchema.node('bulletList', null, [li('one'), li('two')]),
  ])
  const unwrappedDoc = listSchema.node('doc', null, [p('one'), p('two')])
  const nestedDoc = listSchema.node('doc', null, [
    listSchema.node('bulletList', null, [
      li('one', listSchema.node('bulletList', null, [li('two')])),
    ]),
  ])

  const oldPos = 11 // inside "two" at offset 1 ("t|wo")
  for (const newDoc of [unwrappedDoc, nestedDoc]) {
    const recovered = findAbsolutePositionAfterStructuralChange(oldDoc, newDoc, oldPos)
    expect(recovered).not.toBeNull()
    const $recovered = newDoc.resolve(recovered!)
    expect($recovered.parent.textContent).toBe('two')
    expect($recovered.parentOffset).toBe(1)
  }
})
