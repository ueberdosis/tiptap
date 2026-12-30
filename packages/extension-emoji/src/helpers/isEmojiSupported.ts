const cache = new Map<string, boolean>()

let context: CanvasRenderingContext2D | null | undefined
const CANVAS_HEIGHT = 25
const CANVAS_WIDTH = 20
const TEXT_SIZE = Math.floor(CANVAS_HEIGHT / 2)

function getContext() {
  if (context !== undefined) {
    return context
  }

  if (typeof document === 'undefined') {
    context = null
    return context
  }

  const canvas = document.createElement('canvas')
  context = canvas.getContext('2d', { willReadFrequently: true })

  if (context) {
    context.font = `${TEXT_SIZE}px Arial, Sans-Serif`
    context.textBaseline = 'top'
    context.canvas.width = CANVAS_WIDTH * 2
    context.canvas.height = CANVAS_HEIGHT
  }

  return context
}

function isSupported(unicode: string) {
  const ctx = getContext()

  if (!ctx) {
    return false
  }

  ctx.clearRect(0, 0, CANVAS_WIDTH * 2, CANVAS_HEIGHT)

  ctx.fillStyle = '#FF0000'
  ctx.fillText(unicode, 0, 22)
  ctx.fillStyle = '#0000FF'
  ctx.fillText(unicode, CANVAS_WIDTH, 22)

  const left = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT).data
  let index = 0

  for (; index < left.length && !left[index + 3]; index += 4);

  if (index >= left.length) {
    return false
  }

  const x = CANVAS_WIDTH + ((index / 4) % CANVAS_WIDTH)
  const y = Math.floor(index / 4 / CANVAS_WIDTH)
  const right = ctx.getImageData(x, y, 1, 1).data

  if (left[index] !== right[0] || left[index + 2] !== right[2]) {
    return false
  }

  return ctx.measureText(unicode).width < CANVAS_WIDTH
}

export function isEmojiSupported(unicode: string): boolean {
  const cached = cache.get(unicode)

  if (cached !== undefined) {
    return cached
  }

  const supported = isSupported(unicode)

  cache.set(unicode, supported)

  return supported
}
