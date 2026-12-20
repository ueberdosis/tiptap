import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import type { Mark } from '@tiptap/pm/model'
import { Fragment, Slice } from '@tiptap/pm/model'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import {
  AddMarkStep,
  AddNodeMarkStep,
  AttrStep,
  DocAttrStep,
  RemoveMarkStep,
  RemoveNodeMarkStep,
  ReplaceAroundStep,
  ReplaceStep,
} from '@tiptap/pm/transform'
import { describe, expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { isProseMirrorAddMarkStep } from './isProseMirrorAddMarkStep.js'
import { isProseMirrorAddNodeMarkStep } from './isProseMirrorAddNodeMarkStep.js'
import { isProseMirrorAttrStep } from './isProseMirrorAttrStep.js'
import { isProseMirrorCellSelection } from './isProseMirrorCellSelection.js'
import { isProseMirrorDocAttrStep } from './isProseMirrorDocAttrStep.js'
import { isProseMirrorFragment } from './isProseMirrorFragment.js'
import { isProseMirrorNodeSelection } from './isProseMirrorNodeSelection.js'
import { isProseMirrorRemoveMarkStep } from './isProseMirrorRemoveMarkStep.js'
import { isProseMirrorRemoveNodeMarkStep } from './isProseMirrorRemoveNodeMarkStep.js'
import { isProseMirrorReplaceAroundStep } from './isProseMirrorReplaceAroundStep.js'
import { isProseMirrorReplaceStep } from './isProseMirrorReplaceStep.js'
import { isProseMirrorSlice } from './isProseMirrorSlice.js'
import { isProseMirrorStep } from './isProseMirrorStep.js'
import { isProseMirrorStepResult } from './isProseMirrorStepResult.js'

const mark = { toJSON: () => ({ type: 'bold', attrs: {} }) } as unknown as Mark

describe('ProseMirror type guards', () => {
  it.each([
    {
      name: 'isProseMirrorAddMarkStep',
      guard: isProseMirrorAddMarkStep,
      valid: new AddMarkStep(1, 5, mark),
      otherStep: new RemoveMarkStep(1, 5, mark),
    },
    {
      name: 'isProseMirrorRemoveMarkStep',
      guard: isProseMirrorRemoveMarkStep,
      valid: new RemoveMarkStep(1, 5, mark),
      otherStep: new AddMarkStep(1, 5, mark),
    },
    {
      name: 'isProseMirrorAddNodeMarkStep',
      guard: isProseMirrorAddNodeMarkStep,
      valid: new AddNodeMarkStep(1, mark),
      otherStep: new RemoveNodeMarkStep(1, mark),
    },
    {
      name: 'isProseMirrorRemoveNodeMarkStep',
      guard: isProseMirrorRemoveNodeMarkStep,
      valid: new RemoveNodeMarkStep(1, mark),
      otherStep: new AddNodeMarkStep(1, mark),
    },
    {
      name: 'isProseMirrorAttrStep',
      guard: isProseMirrorAttrStep,
      valid: new AttrStep(1, 'src', 'image.png'),
      otherStep: new ReplaceStep(1, 5, Slice.empty),
    },
    {
      name: 'isProseMirrorDocAttrStep',
      guard: isProseMirrorDocAttrStep,
      valid: new DocAttrStep('title', 'demo'),
      otherStep: new ReplaceStep(1, 5, Slice.empty),
    },
    {
      name: 'isProseMirrorReplaceStep',
      guard: isProseMirrorReplaceStep,
      valid: new ReplaceStep(1, 5, Slice.empty),
      otherStep: new ReplaceAroundStep(1, 5, 2, 4, Slice.empty, 0),
    },
    {
      name: 'isProseMirrorReplaceAroundStep',
      guard: isProseMirrorReplaceAroundStep,
      valid: new ReplaceAroundStep(1, 5, 2, 4, Slice.empty, 0),
      otherStep: new ReplaceStep(1, 5, Slice.empty),
    },
  ])('$name matches its step and rejects other steps and values', ({ guard, valid, otherStep }) => {
    expect(guard(valid)).toBe(true)
    expect(guard(otherStep)).toBe(false)
    expect(guard(null)).toBe(false)
    expect(guard({})).toBe(false)
  })

  it('isProseMirrorStep matches Step instances and step-shaped objects', () => {
    const stepShape = {
      apply: () => {},
      getMap: () => {},
      invert: () => {},
      map: () => {},
      merge: () => {},
      toJSON: () => {},
    }

    expect(isProseMirrorStep(new ReplaceStep(1, 5, Slice.empty))).toBe(true)
    expect(isProseMirrorStep(stepShape)).toBe(true)
    expect(isProseMirrorStep(null)).toBe(false)
    expect(isProseMirrorStep('step')).toBe(false)
    expect(isProseMirrorStep({})).toBe(false)
  })

  it('isProseMirrorStepResult matches valid success and failure results only', () => {
    expect(isProseMirrorStepResult({ doc: {}, failed: null })).toBe(true)
    expect(isProseMirrorStepResult({ doc: null, failed: 'boom' })).toBe(true)
    expect(isProseMirrorStepResult({ doc: {}, failed: 'boom' })).toBe(false)
    expect(isProseMirrorStepResult({ doc: null, failed: null })).toBe(false)
    expect(isProseMirrorStepResult(null)).toBe(false)
    expect(isProseMirrorStepResult({})).toBe(false)
  })

  it('isProseMirrorSlice matches Slice instances only', () => {
    expect(isProseMirrorSlice(Slice.empty)).toBe(true)
    expect(isProseMirrorSlice(null)).toBe(false)
    expect(isProseMirrorSlice('text')).toBe(false)
    expect(isProseMirrorSlice({ openStart: 0, openEnd: 0 })).toBe(false)
  })

  it('isProseMirrorFragment matches Fragment instances only', () => {
    expect(isProseMirrorFragment(Fragment.empty)).toBe(true)
    expect(isProseMirrorFragment(null)).toBe(false)
    expect(isProseMirrorFragment('text')).toBe(false)
    expect(isProseMirrorFragment({ size: 0 })).toBe(false)
    expect(
      isProseMirrorFragment({
        content: [],
        size: 0,
        nodesBetween: () => {},
        descendants: () => {},
        textBetween: () => {},
        append: () => {},
        cut: () => {},
      }),
    ).toBe(false)
  })

  it('isProseMirrorNodeSelection matches NodeSelection instances only', () => {
    const editor = new Editor({
      extensions: [Document, Paragraph, Text],
      content: '<p>hello</p>',
    })
    const doc = editor.state.doc
    editor.destroy()

    expect(isProseMirrorNodeSelection(NodeSelection.create(doc, 1))).toBe(true)
    expect(isProseMirrorNodeSelection(TextSelection.create(doc, 2))).toBe(false)
    expect(isProseMirrorNodeSelection(null)).toBe(false)
    expect(isProseMirrorNodeSelection(undefined)).toBe(false)
    expect(isProseMirrorNodeSelection('selection')).toBe(false)
    expect(isProseMirrorNodeSelection(42)).toBe(false)
    expect(isProseMirrorNodeSelection({ node: undefined })).toBe(false)
    expect(isProseMirrorNodeSelection({ node: null })).toBe(false)
  })

  it('isProseMirrorCellSelection matches values with the cell-iteration API only', () => {
    expect(isProseMirrorCellSelection({ forEachCell: () => {} })).toBe(true)
    expect(isProseMirrorCellSelection(null)).toBe(false)
    expect(isProseMirrorCellSelection(undefined)).toBe(false)
    expect(isProseMirrorCellSelection({})).toBe(false)
    expect(isProseMirrorCellSelection('selection')).toBe(false)
    expect(isProseMirrorCellSelection(42)).toBe(false)
  })
})
