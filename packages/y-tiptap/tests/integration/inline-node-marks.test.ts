import type { Mark, Node } from 'prosemirror-model'
import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { prosemirrorToYXmlFragment, yXmlFragmentToProseMirrorRootNode } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

const comment = schema.mark('comment', { id: 'one' })
const strong = schema.mark('strong')
const text = schema.text.bind(schema)
const image = (marks: readonly Mark[] = []) =>
  schema.nodes.image.create({ src: '/image.png' }, null, marks)
const hardBreak = (marks: readonly Mark[] = []) => schema.nodes.hard_break.create(null, null, marks)
const paragraph = (...content: Node[]) =>
  schema.node('doc', null, schema.node('paragraph', null, content))

it.each([
  { name: 'an inline image', inline: image },
  { name: 'a hard break', inline: hardBreak },
])('syncs marks on $name', ({ inline }) => {
  const { alice, bob, sync, join, expectDocument } = createCollaboration(
    paragraph(text('a'), inline(), text('b')),
  )

  alice.dispatch(alice.state.tr.addMark(1, 4, comment).addMark(2, 3, strong))
  sync()
  expectDocument(paragraph(text('a', [comment]), inline([strong, comment]), text('b', [comment])))

  bob.dispatch(bob.state.tr.removeMark(1, 4, comment))
  sync()
  join()
  expectDocument(paragraph(text('a'), inline([strong]), text('b')))
})

it('restores marks on an inline node from a second document', () => {
  const content = paragraph(text('a'), image([comment]), hardBreak([strong, comment]))
  const first = new Y.Doc()
  const second = new Y.Doc()
  try {
    prosemirrorToYXmlFragment(content, first.getXmlFragment('prosemirror'))
    Y.applyUpdate(second, Y.encodeStateAsUpdate(first))

    const restored = yXmlFragmentToProseMirrorRootNode(second.getXmlFragment('prosemirror'), schema)

    expect(restored.toJSON()).toEqual(content.toJSON())
  } finally {
    first.destroy()
    second.destroy()
  }
})
