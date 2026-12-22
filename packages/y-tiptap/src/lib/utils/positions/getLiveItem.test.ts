import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { getLiveItem } from './getLiveItem.js'

it('follows the same character after undo recreates its text', () => {
  const doc = new Y.Doc()
  const text = doc.getText('text')
  const undoManager = new Y.UndoManager(text)

  text.insert(0, 'abc')
  undoManager.stopCapturing()
  const { item: b } = Y.createRelativePositionFromTypeIndex(text, 1)
  text.delete(0, 3)
  expect(getLiveItem(doc, b!)).toBeNull()

  undoManager.undo()
  text.delete(0, 1)
  expect(getLiveItem(doc, b!)?.content.getContent()).toEqual(['b', 'c'])

  text.delete(0, 1)
  expect(getLiveItem(doc, b!)).toBeNull()
})
