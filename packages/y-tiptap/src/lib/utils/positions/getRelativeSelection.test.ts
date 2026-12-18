import { AllSelection, EditorState, TextSelection } from 'prosemirror-state'
import { expect, it, vi } from 'vite-plus/test'
import * as Y from 'yjs'

import { schema } from '../../../../tests/utils/testSchema.js'
import { ProsemirrorBinding } from '../binding/ProsemirrorBinding.js'
import { createEmptyMeta } from '../conversion/createEmptyMeta.js'
import { updateYFragment } from '../reconciliation/updateYFragment.js'
import { getRelativeSelection } from './getRelativeSelection.js'
import { relativePositionToAbsolutePosition } from './relativePositionToAbsolutePosition.js'

it('preserves both ends of an empty AllSelection in an unnamed fragment', () => {
  const document = new Y.Doc()
  const fragment = document.getXmlFragment()
  const binding = new ProsemirrorBinding(fragment)
  const doc = schema.topNodeType.create()
  const state = EditorState.create({ doc, selection: new AllSelection(doc) })

  try {
    const { anchor, head } = getRelativeSelection(binding, state)

    for (const position of [anchor, head]) {
      expect(position.tname).toBe('')
      expect(
        relativePositionToAbsolutePosition(document, fragment, position, binding.mapping),
      ).toBe(0)
    }
  } finally {
    document.destroy()
  }
})

it.each([
  [2, 2, 1],
  [2, 3, 2],
  [3, 2, 2],
])(
  'walks each distinct text position once for a selection from %i to %i',
  (anchor, head, reads) => {
    const document = new Y.Doc()
    const fragment = document.getXmlFragment('prosemirror')
    const meta = createEmptyMeta()
    const doc = schema.node('doc', null, schema.node('paragraph', null, schema.text('abc')))
    updateYFragment(document, fragment, doc, meta)
    const binding = new ProsemirrorBinding(fragment, meta.mapping)
    const state = EditorState.create({ doc, selection: TextSelection.create(doc, anchor, head) })

    try {
      const lookup = vi.spyOn(binding.mapping, 'get')
      const selection = getRelativeSelection(binding, state)

      expect(lookup).toHaveBeenCalledTimes(reads)
      expect(selection.anchor).not.toBe(selection.head)
      expect(
        relativePositionToAbsolutePosition(document, fragment, selection.anchor, meta.mapping),
      ).toBe(anchor)
      expect(
        relativePositionToAbsolutePosition(document, fragment, selection.head, meta.mapping),
      ).toBe(head)
    } finally {
      document.destroy()
    }
  },
)
