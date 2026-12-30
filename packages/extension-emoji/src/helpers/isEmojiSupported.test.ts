import { describe, expect, it, vi } from 'vite-plus/test'

import { isEmojiSupported } from './isEmojiSupported.js'

describe('isEmojiSupported', () => {
  it('requests a canvas context with readback optimization', () => {
    const getContext = vi.fn().mockReturnValue(null)
    const canvas = { getContext } as unknown as HTMLCanvasElement
    const createElement = vi.spyOn(document, 'createElement').mockReturnValue(canvas)

    expect(isEmojiSupported('😀')).toBe(false)
    expect(getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true })

    createElement.mockRestore()
  })
})
