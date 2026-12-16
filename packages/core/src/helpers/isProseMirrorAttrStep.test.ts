import { AttrStep, ReplaceStep } from '@tiptap/core/pm/transform'
import { Slice } from '@tiptap/core/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import { isProseMirrorAttrStep } from './isProseMirrorAttrStep.js'

describe('isProseMirrorAttrStep', () => {
  it('returns true for an AttrStep', () => {
    expect(isProseMirrorAttrStep(new AttrStep(1, 'src', 'image.png'))).toBe(true)
  })

  it('returns false for other steps and values', () => {
    expect(isProseMirrorAttrStep(new ReplaceStep(1, 5, Slice.empty))).toBe(false)
    expect(isProseMirrorAttrStep(null)).toBe(false)
    expect(isProseMirrorAttrStep({})).toBe(false)
  })
})
